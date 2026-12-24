import test from 'node:test';
import assert from 'node:assert/strict';
import { closeDb } from '../../src/config/db.js';
import { env } from '../../src/config/env.js';
import { adminRepository } from '../../src/repositories/admin.repository.js';
import { userRepository } from '../../src/repositories/user.repository.js';
import { authService } from '../../src/services/auth.service.js';
import { ensureConfiguredAdmin } from '../../src/services/adminBootstrap.service.js';

const skipWithoutDb = env.DB_ENABLED ? false : 'needs a database (DB_ENABLED=true)';

test.after(async () => {
	await closeDb().catch(() => {});
});

test('no email address is an administrator by itself', async () => {
	for (const local of ['admin', 'demo', 'root']) {
		const session = await authService.register({
			name: 'Visitor',
			email: `${local}.${Date.now()}@ezzgo.com`,
			password: 'VisitorPass123'
		});
		assert.equal(session.user.role, 'user');
	}
});

test('formerly built-in accounts cannot sign in', async () => {
	for (const email of ['admin@ezzgo.com', 'demo@ezzgo.local']) {
		await assert.rejects(
			authService.login({ email, password: 'any-password', mode: 'admin' }),
			(error) => error.code === 'AUTH_INVALID_CREDENTIALS'
		);
	}
});

test('without settings, or with a short password, no admin is created', async () => {
	assert.equal(await ensureConfiguredAdmin({ email: '', password: '' }), 'skipped');
	assert.equal(await ensureConfiguredAdmin({ email: 'boss@example.com', password: 'short' }), 'skipped');
});

test('the configured admin is created, then follows password and role changes', { skip: skipWithoutDb }, async () => {
	const email = `boss_${Date.now()}@example.com`;
	const first = { email, password: 'first-long-password', name: 'Boss' };

	assert.equal(await ensureConfiguredAdmin(first), 'created');
	assert.equal(await ensureConfiguredAdmin(first), 'unchanged');
	const session = await authService.login({ email, password: first.password, mode: 'admin' });
	assert.equal(session.user.role, 'admin');

	assert.equal(await ensureConfiguredAdmin({ ...first, password: 'second-long-password' }), 'updated');
	await assert.rejects(authService.login({ email, password: first.password, mode: 'admin' }));
	assert.ok((await authService.login({ email, password: 'second-long-password', mode: 'admin' })).token);

	const user = await userRepository.findByEmail(email);
	await adminRepository.updateUser(user.id, { role: 'user' });
	assert.equal(await ensureConfiguredAdmin({ ...first, password: 'second-long-password' }), 'updated');
	assert.equal((await userRepository.findByEmail(email)).role, 'admin');
});
