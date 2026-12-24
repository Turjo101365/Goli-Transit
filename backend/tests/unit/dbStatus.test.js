import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { closeDb, dbConfig, getDbStatus, initDb } from '../../src/config/db.js';

const original = { ...dbConfig };
after(async () => {
	Object.assign(dbConfig, original);
	await closeDb();
});

for (const dialect of ['mysql', 'postgres']) {
	test(`the status says why ${dialect} cannot be reached, without naming the host`, async () => {
		Object.assign(dbConfig, {
			enabled: true,
			dialect,
			host: '127.0.0.1',
			port: 1, // nothing listens here
			connectionString: 'postgresql://someone:secret@127.0.0.1:1/goli'
		});

		assert.equal(await initDb(), null);
		const status = getDbStatus();
		assert.equal(status.reason, 'connection_failed');
		assert.equal(status.code, 'ECONNREFUSED');
		assert.doesNotMatch(JSON.stringify(status), /127\.0\.0\.1|someone|secret/);
	});
}
