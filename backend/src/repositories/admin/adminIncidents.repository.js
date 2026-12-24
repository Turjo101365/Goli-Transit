import { dbQuery } from '../../config/db.js';
import { formatMySqlDateTime } from '../../utils/mysqlDateTime.js';

export const incidentMethods = {
  // --- 4. ANOMALIES & DISRUPTIONS ---
  async listAnomalies({ status = '', limit = 50, offset = 0 } = {}) {
    let sql = `SELECT id, type, reason, starts_at, expires_at, status, payload, created_at FROM anomalies WHERE 1=1`;
    const params = {};
    if (status) {
      sql += ` AND status = :status`;
      params.status = status;
    }
    sql += ` ORDER BY id DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`;

    const rows = await dbQuery(sql, params);
    return rows.map(r => ({
      id: r.id,
      type: r.type,
      reason: r.reason,
      startsAt: r.starts_at,
      expiresAt: r.expires_at,
      status: r.status,
      payload: typeof r.payload === 'string' ? JSON.parse(r.payload || '{}') : r.payload,
      createdAt: r.created_at
    }));
  },

  async createAnomaly({ type, reason, expiresAt, payload, affectedEdges = [] }) {
    const result = await dbQuery(
      `INSERT INTO anomalies (type, reason, starts_at, expires_at, status, payload)
       VALUES (:type, :reason, CURRENT_TIMESTAMP, :expiresAt, 'active', :payload)`,
      {
        type,
        reason,
        expiresAt: formatMySqlDateTime(expiresAt),
        payload: JSON.stringify(payload || { reason, affectedEdges })
      }
    );

    const anomalyId = result.insertId;

    if (anomalyId && Array.isArray(affectedEdges) && affectedEdges.length > 0) {
      for (const edge of affectedEdges) {
        try {
          await dbQuery(
            `INSERT INTO anomaly_edges (anomaly_id, from_node, to_node, mode, multiplier, updated_weight)
             VALUES (:anomalyId, :from, :to, :mode, :multiplier, :updatedWeight)`,
            {
              anomalyId,
              from: edge.from,
              to: edge.to,
              mode: edge.mode || 'bus',
              multiplier: edge.multiplier || 1.5,
              updatedWeight: edge.updatedWeight || (edge.baseMinutes ? edge.baseMinutes * (edge.multiplier || 1.5) : 10)
            }
          );
        } catch (_err) {
          // ignore duplicate / non-existing edge errors gracefully
        }
      }
    }

    const rows = await dbQuery(`SELECT * FROM anomalies WHERE id = :id LIMIT 1`, { id: anomalyId });
    return rows[0] || null;
  },

  async resolveAnomaly(id) {
    await dbQuery(`UPDATE anomalies SET status = 'resolved' WHERE id = :id`, { id });
    const rows = await dbQuery(`SELECT * FROM anomalies WHERE id = :id LIMIT 1`, { id });
    return rows[0] || null;
  },

  // --- 5. INCIDENT REPORTS ---
  async listIncidents({ status = '', type = '', limit = 50, offset = 0 } = {}) {
    let sql = `
      SELECT ir.id, ir.user_id, ir.reporter_name, ir.title, ir.description, ir.type, ir.location_name,
             ir.lat, ir.lng, ir.corridor_id, ir.severity, ir.status, ir.upvotes, ir.verified_by,
             ir.created_at, ir.updated_at,
             u.name as verifier_name
      FROM incident_reports ir
      LEFT JOIN users u ON u.id = ir.verified_by
      WHERE 1=1
    `;
    const params = {};
    if (status) {
      sql += ` AND ir.status = :status`;
      params.status = status;
    }
    if (type) {
      sql += ` AND ir.type = :type`;
      params.type = type;
    }
    sql += ` ORDER BY ir.created_at DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`;

    const rows = await dbQuery(sql, params);
    return rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      reporterName: r.reporter_name || 'Commuter',
      title: r.title,
      description: r.description,
      type: r.type,
      locationName: r.location_name,
      lat: r.lat ? Number(r.lat) : null,
      lng: r.lng ? Number(r.lng) : null,
      corridorId: r.corridor_id,
      severity: r.severity,
      status: r.status,
      upvotes: Number(r.upvotes || 0),
      verifiedBy: r.verified_by,
      verifierName: r.verifier_name,
      createdAt: r.created_at,
      updatedAt: r.updated_at
    }));
  },

  async updateIncidentStatus(id, { status, verifiedBy }) {
    await dbQuery(
      `UPDATE incident_reports SET status = :status, verified_by = :verifiedBy, updated_at = CURRENT_TIMESTAMP WHERE id = :id`,
      { id, status, verifiedBy: verifiedBy || null }
    );
    const rows = await dbQuery(`SELECT * FROM incident_reports WHERE id = :id LIMIT 1`, { id });
    return rows[0] || null;
  },
};
