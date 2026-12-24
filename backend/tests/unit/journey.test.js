import test, { after, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { graphCache } from '../../src/cache/graph.cache.js';
import { closeDb } from '../../src/config/db.js';
import { Graph } from '../../src/core/graph-engine/graph.js';
import { evaluateJourney } from '../../src/services/journey.service.js';

// Two stations a long bus ride apart; the rider sits in a bus next to the first.
const NEAR = { type: 'metro_station', nameBn: 'কাছের স্টেশন', nameEn: 'Near', lat: 23.80, lng: 90.37 };
const FAR = { type: 'metro_station', nameBn: 'দূরের স্টেশন', nameEn: 'Far', lat: 23.70, lng: 90.37 };

const realFetch = globalThis.fetch;
let rider = 0;

beforeEach(() => {
	const graph = new Graph();
	graph.addNode('near', NEAR);
	graph.addNode('far', FAR);
	graph.addEdge('near', 'far', 'metro', 15).fareTaka = 60;
	graphCache.graph = graph;
	globalThis.fetch = async () => ({ ok: true, json: async () => ({ current: { precipitation: 0 } }) });
	rider += 1;
});

after(closeDb); // an open pool keeps the test process alive

afterEach(() => {
	graphCache.graph = null;
	globalThis.fetch = realFetch;
});

const ride = (at) =>
	evaluateJourney({ userId: `rider-${rider}`, currentMode: 'bus', lat: 23.801, lng: 90.37, destinationNodeId: 'far', at: new Date(at) });

test('a clearly faster metro during service hours raises an alert', async () => {
	const result = await ride('2026-08-31T08:00:00Z'); // Mon 2:00 PM Dhaka
	assert.equal(result.shouldAlert, true);
	assert.equal(result.bestSwitch.atNode, 'near');
	assert.equal(result.bestSwitch.fare, 60);
	assert.match(result.reason.en, /[0-9] min/);
	assert.doesNotMatch(result.reason.bn, /[0-9]/);
});

test('nobody is sent off the bus to a station that is closed to ticket buyers', async () => {
	const result = await ride('2026-08-31T15:30:00Z'); // Mon 9:30 PM Dhaka
	assert.equal(result.shouldAlert, false);
	assert.match(result.reason.en, /Rapid Pass/);
	assert.match(result.reason.bn, /পাস/);
	assert.ok(result.bestSwitch, 'the option stays visible for a pass holder');
});

test('nobody is sent to a station that closes during the walk to it', async () => {
	const result = await ride('2026-08-31T14:49:00Z'); // Mon 8:49 PM, one minute before the counters close
	assert.equal(result.shouldAlert, false);
	assert.match(result.reason.en, /Ticket counters closed/);
});

test('after closing there is no metro to switch to', async () => {
	const result = await ride('2026-08-31T16:30:00Z'); // Mon 10:30 PM Dhaka
	assert.equal(result.bestSwitch, null);
	assert.equal(result.shouldAlert, false);
	assert.match(result.reason.en, /fully closed/);
});
