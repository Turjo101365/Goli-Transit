import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { ensureGraphCache, graphCache, invalidateGraphCache, refreshGraphSnapshot } from '../../src/cache/graph.cache.js';
import { redisClient } from '../../src/cache/redis.client.js';
import { graphRepository } from '../../src/repositories/graph.repository.js';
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

test('stations load by themselves when the database comes back after the start', async (t) => {
	const store = new Map();
	t.mock.method(redisClient, 'setJson', async (key, value) => store.set(key, value));
	t.mock.method(redisClient, 'getJson', async (key) => store.get(key) ?? null);
	t.mock.timers.enable({ apis: ['Date'], now: Date.now() });

	let up = false;
	const stations = ['a', 'b'].map((id, i) => ({ id, metadata: { type: 'metro_station', lat: 23.8 + i / 10, lng: 90.4 } }));
	const read = t.mock.method(graphRepository, 'getAllNodes', async () => (up ? stations : []));
	t.mock.method(graphRepository, 'getAllEdges', async () => (up ? [{ from: 'a', to: 'b', mode: 'metro', baseWeight: 3, currentWeight: 3, fareTaka: 20 }] : []));

	assert.equal((await ensureGraphCache()).nodes.size, 0);
	assert.equal(store.size, 0, 'an empty graph is not kept for the next start');

	up = true;
	await ensureGraphCache();
	assert.equal(read.mock.callCount(), 1, 'the database is not asked again at once');

	t.mock.timers.tick(30_000);
	await ensureGraphCache(); // answers with what it has and starts the reload
	await new Promise(setImmediate);

	assert.equal((await ensureGraphCache()).nodes.size, 2);
	assert.equal(graphCache.source, 'database');
	assert.equal(store.size, 1);
	assert.equal(read.mock.callCount(), 2);
});
