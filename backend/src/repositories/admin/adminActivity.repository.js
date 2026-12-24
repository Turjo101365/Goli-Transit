import { dbQuery } from '../../config/db.js';

export const activityMethods = {
  async listAllUserActivities({ query = '', type = '', limit = 50, offset = 0 } = {}) {
    let sql = `
      SELECT ua.id, ua.user_id, ua.activity_type, ua.title, ua.details, ua.ip_address, ua.created_at,
             u.name as user_name, u.email as user_email, u.role as user_role, u.avatar_url as user_avatar
      FROM user_activities ua
      LEFT JOIN users u ON u.id = ua.user_id
      WHERE 1=1
    `;
    const params = {};
    if (type) {
      sql += ` AND ua.activity_type = :type`;
      params.type = type;
    }
    if (query) {
      sql += ` AND (ua.title LIKE :query OR u.name LIKE :query OR u.email LIKE :query)`;
      params.query = `%${query}%`;
    }
    sql += ` ORDER BY ua.created_at DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`;

    const countSql = `
      SELECT COUNT(*) as total
      FROM user_activities ua
      LEFT JOIN users u ON u.id = ua.user_id
      WHERE 1=1
      ${type ? 'AND ua.activity_type = :type' : ''}
      ${query ? 'AND (ua.title LIKE :query OR u.name LIKE :query OR u.email LIKE :query)' : ''}
    `;

    try {
      const [rows, countRows] = await Promise.all([
        dbQuery(sql, params),
        dbQuery(countSql, params)
      ]);

      if (rows && rows.length > 0) {
        return {
          activities: rows.map(r => ({
            id: r.id,
            userId: r.user_id,
            userName: r.user_name || 'Commuter',
            userEmail: r.user_email || 'N/A',
            userRole: r.user_role || 'user',
            userAvatar: r.user_avatar || null,
            activityType: r.activity_type,
            title: r.title,
            details: typeof r.details === 'string' ? JSON.parse(r.details || '{}') : r.details,
            ipAddress: r.ip_address,
            createdAt: r.created_at
          })),
          total: Number(countRows[0]?.total || 0),
          limit: Number(limit),
          offset: Number(offset)
        };
      }
    } catch (err) {
      console.warn('Error querying user_activities table, falling back to composite activity stream:', err.message);
    }

    // Fallback: aggregate from saved_routes, trips, users
    const [savedRoutes, trips, users] = await Promise.all([
      dbQuery(`SELECT sr.*, u.name as user_name, u.email as user_email, u.role as user_role, u.avatar_url as user_avatar FROM saved_routes sr LEFT JOIN users u ON u.id = sr.user_id ORDER BY sr.created_at DESC LIMIT 30`).catch(() => []),
      dbQuery(`SELECT t.*, u.name as user_name, u.email as user_email, u.role as user_role, u.avatar_url as user_avatar FROM trips t LEFT JOIN users u ON u.id = t.user_id ORDER BY t.created_at DESC LIMIT 30`).catch(() => []),
      dbQuery(`SELECT id, name, email, role, avatar_url, last_login_at, created_at FROM users ORDER BY created_at DESC LIMIT 20`).catch(() => [])
    ]);

    const fallbackList = [];

    for (const sr of savedRoutes) {
      fallbackList.push({
        id: `sr-${sr.id}`,
        userId: sr.user_id,
        userName: sr.user_name || 'Commuter',
        userEmail: sr.user_email || '',
        userRole: sr.user_role || 'user',
        userAvatar: sr.user_avatar || null,
        activityType: 'SAVED_ROUTE_CREATED',
        title: `Saved route: ${sr.name} (${sr.from_location} → ${sr.to_location})`,
        details: { name: sr.name, fromLocation: sr.from_location, toLocation: sr.to_location, mode: sr.mode },
        createdAt: sr.created_at
      });
    }

    for (const tr of trips) {
      fallbackList.push({
        id: `tr-${tr.id}`,
        userId: tr.user_id,
        userName: tr.user_name || 'Commuter',
        userEmail: tr.user_email || '',
        userRole: tr.user_role || 'user',
        userAvatar: tr.user_avatar || null,
        activityType: 'TRIP_RECORDED',
        title: `Completed trip: ${tr.from_location} → ${tr.to_location} (${tr.mode || 'bus'})`,
        details: { fromLocation: tr.from_location, toLocation: tr.to_location, mode: tr.mode, distanceKm: tr.distance_km },
        createdAt: tr.completed_at || tr.created_at
      });
    }

    for (const u of users) {
      fallbackList.push({
        id: `user-${u.id}`,
        userId: u.id,
        userName: u.name,
        userEmail: u.email,
        userRole: u.role,
        userAvatar: u.avatar_url || null,
        activityType: 'USER_REGISTER',
        title: `Commuter joined EZZ GO`,
        details: { email: u.email },
        createdAt: u.created_at
      });
      if (u.last_login_at) {
        fallbackList.push({
          id: `login-${u.id}`,
          userId: u.id,
          userName: u.name,
          userEmail: u.email,
          userRole: u.role,
          userAvatar: u.avatar_url || null,
          activityType: 'USER_LOGIN',
          title: `Commuter signed in`,
          details: { email: u.email },
          createdAt: u.last_login_at
        });
      }
    }

    fallbackList.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    let filtered = fallbackList;
    if (type) {
      filtered = filtered.filter(a => a.activityType === type);
    }
    if (query) {
      const q = query.toLowerCase();
      filtered = filtered.filter(a => (a.title && a.title.toLowerCase().includes(q)) || (a.userName && a.userName.toLowerCase().includes(q)) || (a.userEmail && a.userEmail.toLowerCase().includes(q)));
    }

    return {
      activities: filtered.slice(offset, offset + limit),
      total: filtered.length,
      limit: Number(limit),
      offset: Number(offset)
    };
  },
};
