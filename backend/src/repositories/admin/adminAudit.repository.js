import { dbQuery } from '../../config/db.js';

export const auditMethods = {
  // --- 7. AUDIT LOGS ---
  async createAuditLog({ adminId, action, targetType, targetId, details = null, ipAddress = null }) {
    try {
      await dbQuery(
        `INSERT INTO admin_audit_logs (admin_id, action, target_type, target_id, details, ip_address)
         VALUES (:adminId, :action, :targetType, :targetId, :details, :ipAddress)`,
        {
          adminId,
          action,
          targetType,
          targetId: String(targetId || ''),
          details: details ? JSON.stringify(details) : null,
          ipAddress: ipAddress || null
        }
      );
    } catch (err) {
      console.warn('Failed to record admin audit log:', err.message);
    }
  },

  async listAuditLogs({ limit = 50, offset = 0 } = {}) {
    const rows = await dbQuery(
      `SELECT a.id, a.admin_id, a.action, a.target_type, a.target_id, a.details, a.ip_address, a.created_at,
              u.name as admin_name, u.email as admin_email, u.role as admin_role
       FROM admin_audit_logs a
       LEFT JOIN users u ON u.id = a.admin_id
       ORDER BY a.id DESC
       LIMIT ${Number(limit)} OFFSET ${Number(offset)}`
    );

    return rows.map(r => ({
      id: r.id,
      adminId: r.admin_id,
      adminName: r.admin_name || 'System Admin',
      adminEmail: r.admin_email || '',
      adminRole: r.admin_role || 'admin',
      action: r.action,
      targetType: r.target_type,
      targetId: r.target_id,
      details: typeof r.details === 'string' ? JSON.parse(r.details || '{}') : r.details,
      ipAddress: r.ip_address,
      createdAt: r.created_at
    }));
  },
};
