import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { ensureGraphCache, graphCache, invalidateGraphCache, refreshGraphSnapshot } from '../../src/cache/graph.cache.js';
import { redisClient } from '../../src/cache/redis.client.js';
import { Graph } from '../../src/core/graph-engine/graph.js';
import { metroPath } from '../../src/core/algorithms/metroPath.js';

afterEach(invalidateGraphCache);

test('metro fares survive a restart that reads the graph from Redis', async (t) => {
	const store = new Map();
	t.mock.method(redisClient, 'setJson', async (key, value) => store.set(key, JSON.stringify(value)));
	t.mock.method(redisClient, 'getJson', async (key) => JSON.parse(store.get(key) ?? 'null'));

	const graph = new Graph();
	graph.addNode('a', { type: 'metro_station' });
	graph.addEdge('a', 'b', 'metro', 3).fareTaka = 20;
	graph.addEdge('b', 'c', 'metro', 3).fareTaka = 10;
	graphCache.graph = graph;
	await refreshGraphSnapshot();

	graphCache.graph = null; // what a restarted server starts from
	const restored = await ensureGraphCache();

	assert.equal(graphCache.source, 'redis');
	assert.equal(metroPath(restored, 'a', 'c').fareTaka, 30);
});
