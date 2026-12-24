import test, { after, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { graphCache } from '../../src/cache/graph.cache.js';
import { closeDb } from '../../src/config/db.js';
import { Graph } from '../../src/core/graph-engine/graph.js';
import { computeDynamicRouteOptions } from '../../src/services/dynamicRoute.service.js';
import { routeResponseValidation } from '../../src/validations/route-response.validation.js';

const FROM = { lat: 23.8084, lng: 90.3682 };
const TO = { lat: 23.7281, lng: 90.4191 };
const realFetch = globalThis.fetch;

beforeEach(() => {
	const graph = new Graph();
	graph.addNode('from', { type: 'metro_station', ...FROM });
	graph.addNode('to', { type: 'metro_station', ...TO });
	graph.addEdge('from', 'to', 'metro', 26).fareTaka = 60;
	graphCache.graph = graph;
	// OSRM: every road trip is 12 km
	globalThis.fetch = async () => ({
		ok: true,
		json: async () => ({ code: 'Ok', routes: [{ distance: 12000, geometry: { coordinates: [[90.36, 23.8], [90.41, 23.72]] } }] })
	});
});

after(closeDb); // an open pool keeps the test process alive

afterEach(() => {
	graphCache.graph = null;
	globalThis.fetch = realFetch;
});

const plan = async (times, extra = {}) =>
	routeResponseValidation.parse(
		await computeDynamicRouteOptions({
			originLat: FROM.lat + 0.002, originLng: FROM.lng, destinationLat: TO.lat, destinationLng: TO.lng + 0.002, ...times, ...extra
		})
	);
const usesMetro = (option) => option.segments.some((segment) => segment.mode === 'metro');

test('during service hours the metro is offered, without a notice', async () => {
	const { options, notices } = await plan({ now: new Date('2026-08-31T08:00:00Z') }); // Mon 2:00 PM Dhaka
	assert.ok(usesMetro(options[0]));
	assert.deepEqual(notices, []);
});

test('at night no metro trip is offered, and the traveller is told why', async () => {
	const { options, notices } = await plan({ now: new Date('2026-08-31T17:30:00Z') }); // Mon 11:30 PM
	assert.ok(options.length > 0);
	assert.ok(!options.some(usesMetro));
	assert.equal(notices.length, 1);
	assert.match(notices[0].en, /fully closed/);
	assert.ok(notices[0].bn);
});

test('a metro only pass holders can enter is never the recommended trip', async () => {
	const { options } = await plan({ now: new Date('2026-08-31T15:20:00Z') }); // Mon 9:20 PM
	assert.ok(!usesMetro(options[0]));
	assert.ok(options[0].isRecommended);
	const metro = options.filter(usesMetro);
	assert.ok(metro.length > 0);
	assert.ok(metro.every((option) => /Rapid Pass/.test(option.notice.en)));
	assert.ok(options.findLastIndex((option) => !usesMetro(option)) < options.findIndex(usesMetro));
});

test('the time that counts is the departure for the chosen arrival, not the time of asking', async () => {
	const asked = new Date('2026-08-31T13:00:00Z'); // Mon 7:00 PM, metro open
	const early = await plan({ now: asked, arriveBy: '2026-08-31T14:15:00Z' }); // be there 8:15 PM
	assert.ok(usesMetro(early.options[0]));

	const late = await plan({ now: asked, arriveBy: '2026-08-31T18:00:00Z' }); // be there at midnight
	assert.ok(!late.options.some(usesMetro));
	assert.equal(late.notices.length, 1);
});

test('nothing is said about the metro to somebody who switched it off', async () => {
	const { notices } = await plan({ now: new Date('2026-08-31T17:30:00Z') }, { allowedModes: ['bus', 'walk'] });
	assert.deepEqual(notices, []);
});

test('the last leg leads to the destination and the legs add up to the total', async () => {
	// A spread of end points, so that the parts are rounded in every direction.
	for (const step of [0.001, 0.0023, 0.0031, 0.0047, 0.0058, 0.0066]) {
		const { options } = await plan(
			{ now: new Date('2026-08-31T08:00:00Z') },
			{ originLat: FROM.lat + step, destinationLng: TO.lng + step * 1.7 }
		);
		for (const option of options) {
			assert.equal(option.segments.reduce((sum, segment) => sum + segment.min, 0), option.p50);
		}
		for (const option of options.filter(usesMetro)) {
			assert.match(option.segments[0].label.en, /to station$/);
			assert.match(option.segments.at(-1).label.en, /to destination$/);
			assert.match(option.segments.at(-1).label.bn, /গন্তব্যে$/);
		}
	}
});
