const db = require('../config/db');

async function hasConflict(
  { staffId, scheduleDate, startTime, endTime, excludeId = null },
  client = db
) {
  const params = [staffId, scheduleDate, startTime, endTime];
  let sql = `
    SELECT id, start_time, end_time, topic
    FROM schedules
    WHERE staff_id = $1
      AND schedule_date = $2
      AND status <> 'cancelled'
      AND start_time < $4
      AND end_time > $3
  `;

  if (excludeId !== null) {
    params.push(excludeId);
    sql += ` AND id <> $${params.length}`;
  }

  sql += ' LIMIT 1';

  const { rows } = await client.query(sql, params);
  return rows[0] || null;
}

async function createSchedule(payload, client = db) {
  const sql = `
    INSERT INTO schedules (
      course_id, module_id, staff_id, schedule_date,
      start_time, end_time, session_type, topic, created_by
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *
  `;
  const params = [
    payload.course_id,
    payload.module_id,
    payload.staff_id,
    payload.schedule_date,
    payload.start_time,
    payload.end_time,
    payload.session_type,
    payload.topic,
    payload.created_by,
  ];

  const { rows } = await client.query(sql, params);
  return rows[0];
}

async function findAllSchedules(filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.date) {
    params.push(filters.date);
    conditions.push(`schedule_date = $${params.length}`);
  }
  if (filters.staff_id) {
    params.push(Number(filters.staff_id));
    conditions.push(`staff_id = $${params.length}`);
  }
  if (filters.course_id) {
    params.push(Number(filters.course_id));
    conditions.push(`course_id = $${params.length}`);
  }
  if (filters.status) {
    params.push(filters.status);
    conditions.push(`status = $${params.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `
    SELECT *
    FROM schedules
    ${whereClause}
    ORDER BY schedule_date ASC, start_time ASC
  `;

  const { rows } = await db.query(sql, params);
  return rows;
}

async function findStaffTodaySchedules(staffId, todayIsoDate) {
  const sql = `
    SELECT *
    FROM schedules
    WHERE staff_id = $1
      AND schedule_date = $2
      AND status <> 'cancelled'
    ORDER BY start_time ASC
  `;
  const { rows } = await db.query(sql, [staffId, todayIsoDate]);
  return rows;
}

async function findStaffSchedulesByRange(staffId, { from, to } = {}) {
  const params = [staffId];
  const conditions = ['staff_id = $1'];

  if (from) {
    params.push(from);
    conditions.push(`schedule_date >= $${params.length}`);
  }
  if (to) {
    params.push(to);
    conditions.push(`schedule_date <= $${params.length}`);
  }

  const sql = `
    SELECT *
    FROM schedules
    WHERE ${conditions.join(' AND ')}
    ORDER BY schedule_date ASC, start_time ASC
  `;
  const { rows } = await db.query(sql, params);
  return rows;
}

async function findScheduleById(id) {
  const { rows } = await db.query('SELECT * FROM schedules WHERE id = $1', [id]);
  return rows[0] || null;
}

async function updateSchedule(id, fields) {
  const allowed = [
    'course_id',
    'module_id',
    'staff_id',
    'schedule_date',
    'start_time',
    'end_time',
    'session_type',
    'topic',
    'status',
  ];

  const sets = [];
  const params = [];

  for (const key of allowed) {
    if (fields[key] !== undefined) {
      params.push(fields[key]);
      sets.push(`${key} = $${params.length}`);
    }
  }

  if (!sets.length) {
    return findScheduleById(id);
  }

  sets.push('updated_at = CURRENT_TIMESTAMP');
  params.push(id);

  const sql = `
    UPDATE schedules
    SET ${sets.join(', ')}
    WHERE id = $${params.length}
    RETURNING *
  `;
  const { rows } = await db.query(sql, params);
  return rows[0] || null;
}

async function deleteSchedule(id) {
  const { rows } = await db.query(
    'DELETE FROM schedules WHERE id = $1 RETURNING *',
    [id]
  );
  return rows[0] || null;
}

module.exports = {
  hasConflict,
  createSchedule,
  findAllSchedules,
  findStaffTodaySchedules,
  findStaffSchedulesByRange,
  findScheduleById,
  updateSchedule,
  deleteSchedule,
};