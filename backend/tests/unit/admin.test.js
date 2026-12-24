import test from 'node:test';
import assert from 'node:assert/strict';
import { closeDb } from '../../src/config/db.js';
import { env } from '../../src/config/env.js';
import { closeRedis } from '../../src/config/redis.js';
import { adminRepository } from '../../src/repositories/admin.repository.js';
import { authService } from '../../src/services/auth.service.js';
import { adminService } from '../../src/services/admin.service.js';

// These read or write real rows: run them with DB_ENABLED=true and a migrated database (CI does).
const needsDb = { skip: env.DB_ENABLED ? false : 'needs a database (DB_ENABLED=true)' };

test.after(async () => {
  await closeRedis().catch(() => {});
  await closeDb().catch(() => {});
  setTimeout(() => process.exit(0), 100).unref();
});

test('Admin Repository - getOverviewStats returns structured data', async () => {
  const stats = await adminRepository.getOverviewStats();
  assert.ok(stats.users, 'Should contain users stats');
  assert.ok(stats.nodes, 'Should contain nodes stats');
  assert.ok(stats.edges, 'Should contain edges stats');
  assert.ok(stats.anomalies, 'Should contain anomalies stats');
  assert.ok(stats.incidents, 'Should contain incidents stats');
  assert.ok(stats.trips, 'Should contain trips stats');
  assert.equal(typeof stats.users.total, 'number');
  assert.equal(typeof stats.nodes.total, 'number');
});

test('Admin Repository - listUsers and filters', async () => {
  const result = await adminRepository.listUsers({ limit: 10, offset: 0 });
  assert.ok(Array.isArray(result.users), 'Users should be an array');
  assert.ok(result.total >= 0, 'Total should be a non-negative number');
});

test('Admin Repository - listNodes and listEdges', needsDb, async () => {
  const nodes = await adminRepository.listNodes();
  assert.ok(Array.isArray(nodes), 'Nodes should be an array');
  assert.ok(nodes.length > 0, 'Should have nodes (e.g. MRT-6 stations)');

  const edges = await adminRepository.listEdges();
  assert.ok(Array.isArray(edges), 'Edges should be an array');
});

test('Admin Repository - getSettings and updateSetting', needsDb, async () => {
  const settings = await adminRepository.getSettings();
  assert.ok(settings.fare_rules, 'Should contain fare_rules');
  assert.ok(settings.alert_thresholds, 'Should contain alert_thresholds');
  assert.ok(settings.system_status, 'Should contain system_status');
});

test('Admin Authentication - Portal separation and role enforcement', needsDb, async () => {
  const dynamicAdminEmail = `admin_auth_test_${Date.now()}@example.com`;
  const dynamicAdminPass = 'AdminTest@123456';
  
  // Register or invite admin
  await adminRepository.createAdminUser({
    name: 'Dynamic Admin',
    email: dynamicAdminEmail,
    role: 'admin',
    passwordHash: (await import('../../src/utils/password.js')).hashPassword(dynamicAdminPass),
    status: 'active'
  });

  // 1. Admin login with mode: 'admin' succeeds
  const result = await authService.login({
    email: dynamicAdminEmail,
    password: dynamicAdminPass,
    mode: 'admin'
  });

  assert.ok(result.token, 'Token should be returned');
  assert.equal(result.user.email, dynamicAdminEmail);
  assert.equal(result.user.role, 'admin');

  // 2. Admin attempting user portal login is blocked
  await assert.rejects(
    async () => {
      await authService.login({
        email: dynamicAdminEmail,
        password: dynamicAdminPass,
        mode: 'user'
      });
    },
    (err) => (err.statusCode === 401 || err.statusCode === 403) && (err.code === 'AUTH_INVALID_CREDENTIALS' || err.code === 'AUTH_ADMIN_PORTAL_REQUIRED')
  );

  // 3. Normal commuter attempting admin portal login is blocked
  const commuterSession = await authService.register({
    name: 'Normal Commuter',
    email: `commuter_test_${Date.now()}@example.com`,
    password: 'CommuterPass@123'
  });

  await assert.rejects(
    async () => {
      await authService.login({
        email: commuterSession.user.email,
        password: 'CommuterPass@123',
        mode: 'admin'
      });
    },
    (err) => (err.statusCode === 401 || err.statusCode === 403) && (err.code === 'AUTH_INVALID_CREDENTIALS' || err.code === 'AUTH_ADMIN_ACCESS_DENIED')
  );
});

test('Admin Repository - listGuestUsers returns database guest sessions', async () => {
  const result = await adminRepository.listGuestUsers({ limit: 10, offset: 0 });
  assert.ok(Array.isArray(result.guests), 'Guests should be an array');
  assert.ok(result.total >= 0, 'Guest count should be non-negative');
});

test('Admin Repository - listSavedRoutes returns all commuter saved routes', async () => {
  const result = await adminRepository.listSavedRoutes({ limit: 10, offset: 0 });
  assert.ok(Array.isArray(result.routes), 'Routes should be an array');
  assert.ok(result.total >= 0, 'Routes count should be non-negative');
  if (result.routes.length > 0) {
    assert.ok(result.routes[0].userName, 'Should contain user name');
    assert.ok(result.routes[0].fromLocation, 'Should contain from location');
  }
});

test('Admin Service - inviteAdmin sends invitation and grants role', needsDb, async () => {
  const adminUser = { id: 1, name: 'Super Admin', email: 'admin@ezzgo.local', role: 'admin' };
  const inviteEmail = `invite_test_${Date.now()}@example.com`;
  
  const result = await adminService.inviteAdmin(
    adminUser,
    {
      email: inviteEmail,
      name: 'Assistant Admin',
      role: 'admin'
    },
    '127.0.0.1'
  );

  assert.equal(result.success, true);
  assert.equal(result.user.email, inviteEmail);
  assert.equal(result.user.role, 'admin');
  assert.ok(result.tempPassword, 'Temporary password should be generated for new user');
});

test('Admin Service - inviteAdmin works with empty/blank name and custom password', needsDb, async () => {
  const adminUser = { id: 1, name: 'Super Admin', email: 'admin@ezzgo.local', role: 'admin' };
  const inviteEmail = `invite_blank_name_${Date.now()}@example.com`;
  const customPassword = 'CustomStaff@Pass99';
  
  const result = await adminService.inviteAdmin(
    adminUser,
    {
      email: inviteEmail,
      name: '',
      role: 'moderator',
      tempPassword: customPassword
    },
    '127.0.0.1'
  );

  assert.equal(result.success, true);
  assert.equal(result.user.email, inviteEmail);
  assert.equal(result.user.role, 'moderator');
  assert.equal(result.tempPassword, customPassword);
});

test('Admin Repository - listTrips returns all commuter trip logs', async () => {
  const result = await adminRepository.listTrips({ limit: 10, offset: 0 });
  assert.ok(Array.isArray(result.trips), 'Trips should be an array');
  assert.ok(result.total >= 0, 'Trips count should be non-negative');
});

