import { dbQuery } from '../../config/db.js';

export const userDetailMethods = {
  async listGuestUsers({ query = '', limit = 50, offset = 0 } = {}) {
    let sql = `
      SELECT u.id, u.name, u.email, u.role, u.status, u.phone, u.last_login_at, u.created_at, u.updated_at,
        (SELECT COUNT(*) FROM trips t WHERE t.user_id = u.id) as trip_count,
        (SELECT COUNT(*) FROM saved_routes sr WHERE sr.user_id = u.id) as saved_routes_count
      FROM users u
      WHERE (u.email LIKE '%guest.ezzgo.local%' OR u.name LIKE '%Guest%' OR u.email LIKE 'guest_%')
    `;
    const params = {};

    if (query) {
      sql += ` AND (u.name LIKE :query OR u.email LIKE :query)`;
      params.query = `%${query}%`;
    }

    sql += ` ORDER BY u.id DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`;

    const countSql = `
      SELECT COUNT(*) as total FROM users u
      WHERE (u.email LIKE '%guest.ezzgo.local%' OR u.name LIKE '%Guest%' OR u.email LIKE 'guest_%')
      ${query ? 'AND (u.name LIKE :query OR u.email LIKE :query)' : ''}
    `;

    const [rows, countRows] = await Promise.all([
      dbQuery(sql, params),
      dbQuery(countSql, params)
    ]);

    return {
      guests: rows.map(r => ({
        id: r.id,
        name: r.name,
        email: r.email,
        role: r.role || 'user',
        status: r.status || 'active',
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

  async getUserDetails(id) {
    const userRows = await dbQuery(
      `SELECT id, name, email, role, status, phone, avatar_url, bio, last_login_at, created_at, updated_at
       FROM users WHERE id = :id LIMIT 1`,
      { id }
    );
    if (!userRows[0]) return null;
    const u = userRows[0];

    const [
      savedRoutesRows,
      tripsRows,
      favoriteStopsRows,
      incidentRows,
      activityRows,
      statsRows
    ] = await Promise.all([
      dbQuery(
        `SELECT id, user_id, name, from_location, to_location, mode, duration_minutes, created_at
         FROM saved_routes WHERE user_id = :id ORDER BY created_at DESC`,
        { id }
      ).catch(() => []),
      dbQuery(
        `SELECT id, user_id, from_location, to_location, mode, distance_km, duration_minutes, status, completed_at, created_at
         FROM trips WHERE user_id = :id ORDER BY completed_at DESC LIMIT 60`,
        { id }
      ).catch(() => []),
      dbQuery(
        `SELECT id, user_id, name, node_id, latitude, longitude, created_at
         FROM favorite_stops WHERE user_id = :id ORDER BY created_at DESC`,
        { id }
      ).catch(() => []),
      dbQuery(
        `SELECT id, user_id, reporter_name, title, description, type, location_name, severity, status, created_at
         FROM incident_reports WHERE user_id = :id ORDER BY created_at DESC`,
        { id }
      ).catch(() => []),
      dbQuery(
        `SELECT id, user_id, activity_type, title, details, ip_address, created_at
         FROM user_activities WHERE user_id = :id ORDER BY created_at DESC LIMIT 100`,
        { id }
      ).catch(() => []),
      dbQuery(
        `SELECT 
           COUNT(*) as totalTrips,
           COALESCE(SUM(distance_km), 0) as totalDistanceKm,
           COALESCE(SUM(duration_minutes), 0) as totalMinutes
         FROM trips WHERE user_id = :id AND status = 'completed'`,
        { id }
      ).catch(() => [{}])
    ]);

    // Construct synthesized timeline from activities, routes, trips, stops, incidents
    const timeline = [...(activityRows || []).map(a => ({
      id: `act-${a.id}`,
      type: a.activity_type,
      title: a.title,
      details: typeof a.details === 'string' ? JSON.parse(a.details || '{}') : a.details,
      ipAddress: a.ip_address,
      createdAt: a.created_at
    }))];

    // If activity table didn't record prior events, synthesize from existing tables:
    for (const sr of (savedRoutesRows || [])) {
      if (!timeline.some(t => t.details?.name === sr.name && t.type === 'SAVED_ROUTE_CREATED')) {
        timeline.push({
          id: `sr-${sr.id}`,
          type: 'SAVED_ROUTE_CREATED',
          title: `Saved route: ${sr.name} (${sr.from_location} → ${sr.to_location})`,
          details: { name: sr.name, fromLocation: sr.from_location, toLocation: sr.to_location, mode: sr.mode, durationMinutes: sr.duration_minutes },
          createdAt: sr.created_at
        });
      }
    }

    for (const tr of (tripsRows || [])) {
      if (!timeline.some(t => t.details?.fromLocation === tr.from_location && t.type === 'TRIP_RECORDED')) {
        timeline.push({
          id: `trip-${tr.id}`,
          type: 'TRIP_RECORDED',
          title: `Completed trip: ${tr.from_location} → ${tr.to_location} (${tr.mode || 'bus'})`,
          details: { fromLocation: tr.from_location, toLocation: tr.to_location, mode: tr.mode, distanceKm: tr.distance_km, durationMinutes: tr.duration_minutes },
          createdAt: tr.completed_at || tr.created_at
        });
      }
    }

    for (const fs of (favoriteStopsRows || [])) {
      if (!timeline.some(t => t.details?.name === fs.name && t.type === 'FAVORITE_STOP_ADDED')) {
        timeline.push({
          id: `fs-${fs.id}`,
          type: 'FAVORITE_STOP_ADDED',
          title: `Added favorite stop: ${fs.name}`,
          details: { name: fs.name, nodeId: fs.node_id },
          createdAt: fs.created_at
        });
      }
    }

    for (const inc of (incidentRows || [])) {
      if (!timeline.some(t => t.details?.title === inc.title && t.type === 'INCIDENT_REPORTED')) {
        timeline.push({
          id: `inc-${inc.id}`,
          type: 'INCIDENT_REPORTED',
          title: `Reported issue: ${inc.title} (${inc.location_name})`,
          details: { title: inc.title, type: inc.type, location: inc.location_name, severity: inc.severity, status: inc.status },
          createdAt: inc.created_at
        });
      }
    }

    // Account creation event
    if (u.created_at) {
      timeline.push({
        id: `reg-${u.id}`,
        type: 'USER_REGISTER',
        title: 'User joined EZZ GO platform',
        details: { email: u.email, name: u.name },
        createdAt: u.created_at
      });
    }

    // Sort timeline newest first
    timeline.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const s = statsRows[0] || {};

    return {
      user: {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role || 'user',
        status: u.status || 'active',
        phone: u.phone || null,
        avatarUrl: u.avatar_url || null,
        bio: u.bio || null,
        lastLoginAt: u.last_login_at,
        createdAt: u.created_at,
        updatedAt: u.updated_at,
        isGuest: Boolean(u.email && u.email.includes('guest'))
      },
      stats: {
        totalTrips: Number(s.totalTrips || tripsRows.length || 0),
        totalDistanceKm: Number(s.totalDistanceKm || 0).toFixed(1),
        totalMinutes: Number(s.totalMinutes || 0),
        savedRoutesCount: savedRoutesRows.length,
        favoriteStopsCount: favoriteStopsRows.length,
        incidentReportsCount: incidentRows.length
      },
      savedRoutes: savedRoutesRows.map(r => ({
        id: r.id,
        userId: r.user_id,
        name: r.name,
        fromLocation: r.from_location,
        toLocation: r.to_location,
        mode: r.mode || 'metro',
        durationMinutes: r.duration_minutes,
        createdAt: r.created_at
      })),
      trips: tripsRows.map(r => ({
        id: r.id,
        userId: r.user_id,
        fromLocation: r.from_location,
        toLocation: r.to_location,
        mode: r.mode || 'bus',
        distanceKm: r.distance_km ? Number(r.distance_km) : 0,
        durationMinutes: r.duration_minutes,
        status: r.status || 'completed',
        completedAt: r.completed_at,
        createdAt: r.created_at
      })),
      favoriteStops: favoriteStopsRows.map(r => ({
        id: r.id,
        name: r.name,
        nodeId: r.node_id,
        latitude: r.latitude ? Number(r.latitude) : null,
        longitude: r.longitude ? Number(r.longitude) : null,
        createdAt: r.created_at
      })),
      incidentReports: incidentRows.map(r => ({
        id: r.id,
        title: r.title,
        description: r.description,
        type: r.type,
        locationName: r.location_name,
        severity: r.severity,
        status: r.status,
        createdAt: r.created_at
      })),
      activities: timeline
    };
  },
};
