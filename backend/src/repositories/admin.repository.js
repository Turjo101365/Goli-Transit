import { dbQuery } from '../config/db.js';
import { auditMethods } from './admin/adminAudit.repository.js';
import { settingsMethods } from './admin/adminSettings.repository.js';
import { incidentMethods } from './admin/adminIncidents.repository.js';
import { networkMethods } from './admin/adminNetwork.repository.js';
import { tripMethods } from './admin/adminTrips.repository.js';
import { activityMethods } from './admin/adminActivity.repository.js';
import { userDetailMethods } from './admin/adminUserDetails.repository.js';
import { userMethods } from './admin/adminUsers.repository.js';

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

  ...userMethods,
  ...userDetailMethods,
  ...tripMethods,
  ...activityMethods,
  ...networkMethods,
  ...incidentMethods,
  ...settingsMethods,
  ...auditMethods,
};
