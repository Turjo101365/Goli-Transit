import { dbQuery } from '../../config/db.js';

export const userMethods = {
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
};
