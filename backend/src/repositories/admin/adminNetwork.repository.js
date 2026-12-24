import { dbQuery } from '../../config/db.js';

export const networkMethods = {
  // --- 3. TRANSIT NODES & EDGES ---
  async listNodes({ type = '', search = '' } = {}) {
    let sql = `SELECT id, name_bn, name_en, lat, lng, type, created_at FROM nodes WHERE 1=1`;
    const params = {};
    if (type) {
      sql += ` AND type = :type`;
      params.type = type;
    }
    if (search) {
      sql += ` AND (name_bn LIKE :search OR name_en LIKE :search OR id LIKE :search)`;
      params.search = `%${search}%`;
    }
    sql += ` ORDER BY name_en ASC`;

    const rows = await dbQuery(sql, params);
    return rows.map(r => ({
      id: r.id,
      nameBn: r.name_bn,
      nameEn: r.name_en,
      lat: Number(r.lat),
      lng: Number(r.lng),
      type: r.type,
      createdAt: r.created_at
    }));
  },

  async createNode({ id, nameBn, nameEn, lat, lng, type }) {
    await dbQuery(
      `INSERT INTO nodes (id, name_bn, name_en, lat, lng, type)
       VALUES (:id, :nameBn, :nameEn, :lat, :lng, :type)`,
      { id, nameBn, nameEn, lat, lng, type: type || 'metro_station' }
    );
    const rows = await dbQuery(`SELECT * FROM nodes WHERE id = :id LIMIT 1`, { id });
    return rows[0] || null;
  },

  async updateNode(id, { nameBn, nameEn, lat, lng, type }) {
    const fields = [];
    const params = { id };
    if (nameBn !== undefined) { fields.push('name_bn = :nameBn'); params.nameBn = nameBn; }
    if (nameEn !== undefined) { fields.push('name_en = :nameEn'); params.nameEn = nameEn; }
    if (lat !== undefined) { fields.push('lat = :lat'); params.lat = lat; }
    if (lng !== undefined) { fields.push('lng = :lng'); params.lng = lng; }
    if (type !== undefined) { fields.push('type = :type'); params.type = type; }

    if (fields.length > 0) {
      await dbQuery(`UPDATE nodes SET ${fields.join(', ')} WHERE id = :id`, params);
    }
    const rows = await dbQuery(`SELECT * FROM nodes WHERE id = :id LIMIT 1`, { id });
    return rows[0] || null;
  },

  async deleteNode(id) {
    const result = await dbQuery(`DELETE FROM nodes WHERE id = :id`, { id });
    return result.affectedRows > 0;
  },

  async listEdges({ mode = '', fromNode = '', toNode = '' } = {}) {
    let sql = `
      SELECT e.id, e.from_node, e.to_node, e.mode, e.base_minutes, e.fare_taka, e.created_at, e.updated_at,
             fn.name_bn as from_name_bn, fn.name_en as from_name_en,
             tn.name_bn as to_name_bn, tn.name_en as to_name_en
      FROM edges e
      LEFT JOIN nodes fn ON fn.id = e.from_node
      LEFT JOIN nodes tn ON tn.id = e.to_node
      WHERE 1=1
    `;
    const params = {};
    if (mode) {
      sql += ` AND e.mode = :mode`;
      params.mode = mode;
    }
    if (fromNode) {
      sql += ` AND e.from_node = :fromNode`;
      params.fromNode = fromNode;
    }
    if (toNode) {
      sql += ` AND e.to_node = :toNode`;
      params.toNode = toNode;
    }
    sql += ` ORDER BY e.id ASC`;

    const rows = await dbQuery(sql, params);
    return rows.map(r => ({
      id: r.id,
      fromNode: r.from_node,
      fromNodeNameBn: r.from_name_bn || r.from_node,
      fromNodeNameEn: r.from_name_en || r.from_node,
      toNode: r.to_node,
      toNodeNameBn: r.to_name_bn || r.to_node,
      toNodeNameEn: r.to_name_en || r.to_node,
      mode: r.mode,
      baseMinutes: r.base_minutes,
      fareTaka: r.fare_taka,
      createdAt: r.created_at,
      updatedAt: r.updated_at
    }));
  },

  async createEdge({ fromNode, toNode, mode, baseMinutes, fareTaka }) {
    const result = await dbQuery(
      `INSERT INTO edges (from_node, to_node, mode, base_minutes, fare_taka)
       VALUES (:fromNode, :toNode, :mode, :baseMinutes, :fareTaka)
       ON DUPLICATE KEY UPDATE base_minutes = :baseMinutes, fare_taka = :fareTaka, updated_at = CURRENT_TIMESTAMP`,
      { fromNode, toNode, mode, baseMinutes, fareTaka }
    );
    return result.insertId || null;
  },

  async updateEdge(id, { baseMinutes, fareTaka, mode }) {
    const fields = [];
    const params = { id };
    if (baseMinutes !== undefined) { fields.push('base_minutes = :baseMinutes'); params.baseMinutes = baseMinutes; }
    if (fareTaka !== undefined) { fields.push('fare_taka = :fareTaka'); params.fareTaka = fareTaka; }
    if (mode !== undefined) { fields.push('mode = :mode'); params.mode = mode; }

    if (fields.length > 0) {
      fields.push('updated_at = CURRENT_TIMESTAMP');
      await dbQuery(`UPDATE edges SET ${fields.join(', ')} WHERE id = :id`, params);
    }
    const rows = await dbQuery(`SELECT * FROM edges WHERE id = :id LIMIT 1`, { id });
    return rows[0] || null;
  },

  async deleteEdge(id) {
    const result = await dbQuery(`DELETE FROM edges WHERE id = :id`, { id });
    return result.affectedRows > 0;
  },
};
