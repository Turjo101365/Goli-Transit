import { anomalyEvent } from '../events/anomaly.event.js';
import { eventEmitter } from '../events/event-emitter.js';
import { graphBuilder } from '../core/graph-engine/graph-builder.js';
import { graphLoader } from '../modules/graph/graph.loader.js';
import { redisClient } from './redis.client.js';
import { redisConfig } from '../config/redis.js';
import { Graph } from '../core/graph-engine/graph.js';
import { logger } from '../utils/logger.js';

// v3: edges carry fareTaka — a v2 entry would bring the graph back without fares.
const GRAPH_CACHE_KEY = 'graph-cache:v3:snapshot';
const FALLBACK_RETRY_MS = 30_000;

export const graphCache = {
	graph: null,
	snapshot: null,
	lastUpdatedAt: null,
	lastAnomaly: null,
	source: 'memory'
};

function timestamp() {
	return new Date().toISOString();
}

function graphFromSnapshot(snapshot) {
	if (!snapshot) {
		return null;
	}

	const graph = new Graph();

	for (const nodeEntry of snapshot.nodes || []) {
		if (typeof nodeEntry === 'string') {
			graph.addNode(nodeEntry, {});
			continue;
		}

		if (nodeEntry && typeof nodeEntry === 'object' && nodeEntry.id) {
			graph.addNode(nodeEntry.id, nodeEntry.metadata || {});
		}
	}

	for (const edgeData of snapshot.edges || []) {
		const edge = graph.addEdge(edgeData.from, edgeData.to, edgeData.mode, Number(edgeData.baseWeight));
		edge.currentWeight = Number(edgeData.currentWeight);
		edge.fareTaka = Number(edgeData.fareTaka) || 0;
		for (const vehicle of edgeData.allowedVehicles || []) {
			edge.allowedVehicles.add(vehicle);
		}
	}

	return graph;
}

// The empty graph the loader returns when the database gives no stations.
function isFallback(graph) {
	return graph === graphBuilder();
}

async function persistSnapshot(snapshot) {
	if (isFallback(graphCache.graph)) {
		return; // would come back later as if it were the real graph
	}

	await redisClient.setJson(GRAPH_CACHE_KEY, snapshot, redisConfig.graphTtlSeconds);
}

let initPromise = null;
let nextFallbackRetry = 0;

export async function ensureGraphCache() {
	if (graphCache.graph) {
		// The database can come back after the server started without it. Requests
		// are not held up: they get the empty graph until the stations are there.
		if (isFallback(graphCache.graph) && Date.now() >= nextFallbackRetry) {
			nextFallbackRetry = Date.now() + FALLBACK_RETRY_MS;
			void replaceFallback();
		}

		return graphCache.graph;
	}

	if (!initPromise) {
		initPromise = (async () => {
			const redisSnapshot = await redisClient.getJson(GRAPH_CACHE_KEY);
			if (redisSnapshot) {
				graphCache.graph = graphFromSnapshot(redisSnapshot);
				graphCache.snapshot = redisSnapshot;
				graphCache.lastUpdatedAt = timestamp();
				graphCache.source = 'redis';
				return graphCache.graph;
			}

			await useGraph((await graphLoader()) || graphBuilder());
			nextFallbackRetry = Date.now() + FALLBACK_RETRY_MS;
			return graphCache.graph;
		})().finally(() => {
			initPromise = null;
		});
	}

	return initPromise;
}

async function useGraph(graph) {
	graphCache.graph = graph;
	graphCache.source = isFallback(graph) ? 'seed' : 'database';
	graphCache.snapshot = graph.snapshot();
	graphCache.lastUpdatedAt = timestamp();
	await persistSnapshot(graphCache.snapshot);
}

async function replaceFallback() {
	try {
		const graph = await graphLoader();
		if (graph && !isFallback(graph) && isFallback(graphCache.graph)) {
			await useGraph(graph);
			logger.info('Stations loaded after a start without them', { nodes: graph.nodes.size });
		}
	} catch (error) {
		logger.warn('Stations still unavailable', { message: error.message });
	}
}

export async function refreshGraphSnapshot() {
	const graph = await ensureGraphCache();
	graphCache.snapshot = graph.snapshot();
	graphCache.lastUpdatedAt = timestamp();
	await persistSnapshot(graphCache.snapshot);
	return graphCache.snapshot;
}

export async function invalidateGraphCache() {
	graphCache.graph = null;
	graphCache.snapshot = null;
	graphCache.lastUpdatedAt = null;
	graphCache.lastAnomaly = null;
	await redisClient.delete(GRAPH_CACHE_KEY);
}

export function updateGraphCacheForAnomaly(appliedEdges, anomalyPayload) {
	if (!graphCache.snapshot) {
		graphCache.snapshot = graphCache.graph ? graphCache.graph.snapshot() : null;
	}

	if (!graphCache.snapshot) {
		return null;
	}

	const appliedMap = new Map(
		appliedEdges.map((entry) => [`${entry.from}|${entry.to}|${entry.mode}`, entry.updatedWeight])
	);

	graphCache.snapshot = {
		...graphCache.snapshot,
		edges: graphCache.snapshot.edges.map((edge) => {
			const key = `${edge.from}|${edge.to}|${edge.mode}`;

			if (!appliedMap.has(key)) {
				return edge;
			}

			return {
				...edge,
				currentWeight: appliedMap.get(key)
			};
		})
	};

	graphCache.lastAnomaly = anomalyPayload;
	graphCache.lastUpdatedAt = timestamp();
	void persistSnapshot(graphCache.snapshot);
	return graphCache.snapshot;
}

eventEmitter.on(anomalyEvent, ({ anomaly, applied }) => {
	updateGraphCacheForAnomaly(applied, anomaly);
});