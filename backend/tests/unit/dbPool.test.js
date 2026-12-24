import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { closeDb, dbConfig, initDb } from '../../src/config/db.js';

after(closeDb);

test('queries that arrive together share one connection pool', { skip: !dbConfig.enabled }, async () => {
	const pools = await Promise.all([initDb(), initDb(), initDb()]);

	assert.ok(pools[0], 'the database is not reachable');
	assert.equal(pools[1], pools[0]);
	assert.equal(pools[2], pools[0]);
});
