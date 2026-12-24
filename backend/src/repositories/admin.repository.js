import { dbQuery } from '../config/db.js';
import { auditMethods } from './admin/adminAudit.repository.js';
import { settingsMethods } from './admin/adminSettings.repository.js';
import { incidentMethods } from './admin/adminIncidents.repository.js';
import { networkMethods } from './admin/adminNetwork.repository.js';
import { tripMethods } from './admin/adminTrips.repository.js';
import { activityMethods } from './admin/adminActivity.repository.js';
import { userDetailMethods } from './admin/adminUserDetails.repository.js';

export const adminRepository = {
  // --- 1. OVERVIEW & ANALYTICS ---
  async getOverviewStats() {
    try {
      const [
        userCountRows,
        nodeCountRows,
        edgeCountRows,
        anomalyCountRows,
        incidentCountRows,
        tripCountRows,
        modeTripRows,
        modeEdgeRows,
        recentLogsRows,
        recentAnomaliesRows,
        savedRouteCountRows,
        guestCountRows
      ] = await Promise.all([
        dbQuery(`
          SELECT 
            COUNT(*) as totalUsers,
            SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as adminCount,
            SUM(CASE WHEN role = 'moderator' THEN 1 ELSE 0 END) as moderatorCount,
            SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as activeUsers,
            SUM(CASE WHEN status = 'suspended' THEN 1 ELSE 0 END) as suspendedUsers
          FROM users
        `),
        dbQuery(`
          SELECT 
            COUNT(*) as totalNodes,
            SUM(CASE WHEN type = 'metro_station' THEN 1 ELSE 0 END) as metroStations,
            SUM(CASE WHEN type = 'bus_stop' THEN 1 ELSE 0 END) as busStops,
            SUM(CASE WHEN type = 'landmark' THEN 1 ELSE 0 END) as landmarks
          FROM nodes
        `),
        dbQuery(`SELECT COUNT(*) as totalEdges FROM edges`),
        dbQuery(`
          SELECT 
            COUNT(*) as totalAnomalies,
            SUM(CASE WHEN status = 'active' AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP) THEN 1 ELSE 0 END) as activeAnomalies
          FROM anomalies
        `),
        dbQuery(`
          SELECT 
            COUNT(*) as totalIncidents,
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pendingIncidents,
            SUM(CASE WHEN status = 'verified' THEN 1 ELSE 0 END) as verifiedIncidents
          FROM incident_reports
        `),
        dbQuery(`
          SELECT 
            COUNT(*) as totalTrips,
            COALESCE(SUM(distance_km), 0) as totalDistanceKm,
            COALESCE(AVG(duration_minutes), 0) as avgDurationMinutes
          FROM trips
        `),
        dbQuery(`
          SELECT mode, COUNT(*) as tripCount
          FROM trips
          WHERE mode IS NOT NULL
          GROUP BY mode
        `),
        dbQuery(`
          SELECT mode, COUNT(*) as edgeCount
          FROM edges
          GROUP BY mode
        `),
        dbQuery(`
          SELECT a.id, a.admin_id, a.action, a.target_type, a.target_id, a.details, a.created_at, u.name as admin_name
          FROM admin_audit_logs a
          LEFT JOIN users u ON u.id = a.admin_id
          ORDER BY a.id DESC
          LIMIT 8
        `),
        dbQuery(`
          SELECT id, type, reason, status, starts_at, expires_at, created_at
          FROM anomalies
          ORDER BY id DESC
          LIMIT 6
        `),
        dbQuery(`SELECT COUNT(*) as totalSavedRoutes FROM saved_routes`),
        dbQuery(`SELECT COUNT(*) as totalGuests FROM users WHERE email LIKE '%guest%' OR name LIKE '%Guest%'`)
      ]);

      const userStats = userCountRows[0] || {};
      const nodeStats = nodeCountRows[0] || {};
      const edgeStats = edgeCountRows[0] || {};
      const anomalyStats = anomalyCountRows[0] || {};
      const incidentStats = incidentCountRows[0] || {};
      const tripStats = tripCountRows[0] || {};
      const savedRouteStats = savedRouteCountRows[0] || {};
      const guestStats = guestCountRows[0] || {};

      return {
        users: {
          total: Number(userStats.totalUsers || 0),
          active: Number(userStats.activeUsers || 0),
          admins: Number(userStats.adminCount || 0),
          moderators: Number(userStats.moderatorCount || 0),
          suspended: Number(userStats.suspendedUsers || 0),
          guests: Number(guestStats.totalGuests || 0)
        },
        savedRoutes: {
          total: Number(savedRouteStats.totalSavedRoutes || 0)
        },
        nodes: {
          total: Number(nodeStats.totalNodes || 0),
          metroStations: Number(nodeStats.metroStations || 0),
          busStops: Number(nodeStats.busStops || 0),
          landmarks: Number(nodeStats.landmarks || 0)
        },
        edges: {
          total: Number(edgeStats.totalEdges || 0),
          modeBreakdown: modeEdgeRows || []
        },
        anomalies: {
          total: Number(anomalyStats.totalAnomalies || 0),
          active: Number(anomalyStats.activeAnomalies || 0),
          recent: recentAnomaliesRows || []
        },
        incidents: {
          total: Number(incidentStats.totalIncidents || 0),
          pending: Number(incidentStats.pendingIncidents || 0),
          verified: Number(incidentStats.verifiedIncidents || 0)
        },
        trips: {
          total: Number(tripStats.totalTrips || 0),
          totalDistanceKm: Number(tripStats.totalDistanceKm || 0).toFixed(1),
          avgDurationMinutes: Math.round(Number(tripStats.avgDurationMinutes || 0)),
          modeDistribution: modeTripRows || []
        },
        recentAuditLogs: recentLogsRows || []
      };
    } catch (error) {
      console.error('Error fetching admin overview stats:', error.message);
      return {
        users: { total: 0, active: 0, admins: 0, moderators: 0, suspended: 0 },
        nodes: { total: 0, metroStations: 0, busStops: 0, landmarks: 0 },
        edges: { total: 0, modeBreakdown: [] },
        anomalies: { total: 0, active: 0, recent: [] },
        incidents: { total: 0, pending: 0, verified: 0 },
        trips: { total: 0, totalDistanceKm: 0, avgDurationMinutes: 0, modeDistribution: [] },
        recentAuditLogs: []
      };
    }
  },

  // --- 2. USER MANAGEMENT ---
  async listUsers({ query = '', role = '', status = '', limit = 50, offset = 0 } = {}) {
    let sql = `
      SELECT u.id, u.name, u.email, u.role, u.status, u.phone, u.last_login_at, u.created_at, u.updated_at,
        (SELECT COUNT(*) FROM trips t WHERE t.user_id = u.id) as trip_count,
        (SELECT COUNT(*) FROM saved_routes sr WHERE sr.user_id = u.id) as saved_routes_count
      FROM users u
      WHERE 1=1
    `;
    const params = {};

    if (query) {
      sql += ` AND (u.name LIKE :query OR u.email LIKE :query OR u.phone LIKE :query)`;
      params.query = `%${query}%`;
    }
    if (role) {
      sql += ` AND u.role = :role`;
      params.role = role;
    }
    if (status) {
      sql += ` AND u.status = :status`;
      params.status = status;
    }

    sql += ` ORDER BY u.id DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`;

    const countSql = `
      SELECT COUNT(*) as total FROM users u WHERE 1=1
      ${query ? 'AND (u.name LIKE :query OR u.email LIKE :query OR u.phone LIKE :query)' : ''}
      ${role ? 'AND u.role = :role' : ''}
      ${status ? 'AND u.status = :status' : ''}
    `;

    const [rows, countRows] = await Promise.all([
      dbQuery(sql, params),
      dbQuery(countSql, params)
    ]);

    return {
      users: rows.map(r => ({
        id: r.id,
        name: r.name,
        email: r.email,
        role: r.role || 'user',
        status: r.status || 'active',
        phone: r.phone || null,
        lastLoginAt: r.last_login_at,
        createdAt: r.created_at,
        tripCount: Number(r.trip_count || 0),
        savedRoutesCount: Number(r.saved_routes_count || 0)
      })),
      total: Number(countRows[0]?.total || 0),
      limit: Number(limit),
      offset: Number(offset)
    };
  },

  async getUserById(id) {
    const rows = await dbQuery(
      `SELECT id, name, email, role, status, phone, last_login_at, created_at, updated_at FROM users WHERE id = :id LIMIT 1`,
      { id }
    );
    if (!rows[0]) return null;
    const u = rows[0];
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role || 'user',
      status: u.status || 'active',
      phone: u.phone || null,
      lastLoginAt: u.last_login_at,
      createdAt: u.created_at,
      updatedAt: u.updated_at
    };
  },

  async getUserByEmail(email) {
    const rows = await dbQuery(
      `SELECT id, name, email, role, status, phone, last_login_at, created_at, updated_at FROM users WHERE email = :email LIMIT 1`,
      { email }
    );
    if (!rows[0]) return null;
    const u = rows[0];
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role || 'user',
      status: u.status || 'active',
      phone: u.phone || null,
      lastLoginAt: u.last_login_at,
      createdAt: u.created_at,
      updatedAt: u.updated_at
    };
  },

  async createAdminUser({ name, email, role = 'admin', passwordHash, status = 'active' }) {
    const res = await dbQuery(
      `INSERT INTO users (name, email, role, password, password_hash, status)
       VALUES (:name, :email, :role, :passwordHash, :passwordHash, :status)`,
      {
        name,
        email,
        role,
        passwordHash,
        status
      }
    );
    const newId = res.insertId || res[0]?.id;
    return this.getUserById(newId);
  },

  async updateUser(id, { name, email, role, status, phone }) {
    const fields = [];
    const params = { id };

    if (name !== undefined) { fields.push('name = :name'); params.name = name; }
    if (email !== undefined) { fields.push('email = :email'); params.email = email; }
    if (role !== undefined) { fields.push('role = :role'); params.role = role; }
    if (status !== undefined) { fields.push('status = :status'); params.status = status; }
    if (phone !== undefined) { fields.push('phone = :phone'); params.phone = phone; }

    if (fields.length === 0) return this.getUserById(id);

    fields.push('updated_at = CURRENT_TIMESTAMP');
    await dbQuery(`UPDATE users SET ${fields.join(', ')} WHERE id = :id`, params);
    return this.getUserById(id);
  },

  async deleteUser(id) {
    const result = await dbQuery(`DELETE FROM users WHERE id = :id`, { id });
    return result.affectedRows > 0;
  },

  ...userDetailMethods,
  ...tripMethods,
  ...activityMethods,
  ...networkMethods,
  ...incidentMethods,
  ...settingsMethods,
  ...auditMethods,
};
