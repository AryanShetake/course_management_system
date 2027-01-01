const db = require('../config/db');

const normTime = (t) => (t && String(t).length === 5 ? `${t}:00` : t);
const parseJson = (v) => (typeof v === 'string' ? JSON.parse(v) : v);

const SCHEDULE_SELECT = `
    SELECT s.*, c.course_name, m.module_name
    FROM schedules s
    JOIN courses c ON c.course_id = s.course_id
    JOIN modules m ON m.module_id = s.module_id`;

const WEEKLY_SELECT = `
    SELECT ws.*, c.course_name, m.module_name
    FROM weekly_schedules ws
    JOIN courses c ON c.course_id = ws.course_id
    JOIN modules m ON m.module_id = ws.module_id`;

const formatWeekly = (row) => ({
    ...row,
    working_days: parseJson(row.working_days),
    sessions_template: parseJson(row.sessions_template),
});

async function attachStaff(schedules, conn = db) {
    if (!schedules.length) return [];
    const ids = schedules.map((s) => s.schedule_id);
    const [rows] = await conn.execute(
        `SELECT ss.schedule_id, u.user_id AS staff_id, u.name, u.email, u.designation, u.status
         FROM schedule_staff ss
         JOIN users u ON u.user_id = ss.staff_id
         WHERE ss.schedule_id IN (${ids.map(() => '?').join(', ')})
         ORDER BY u.user_id ASC`,
        ids
    );
    const map = new Map();
    for (const { schedule_id, ...staff } of rows) {
        if (!map.has(schedule_id)) map.set(schedule_id, []);
        map.get(schedule_id).push(staff);
    }
    return schedules.map((s) => ({ ...s, assigned_staff: map.get(s.schedule_id) || [] }));
}

async function checkRefsAndStaff(courseId, moduleId, staffIds, conn) {
    const [course] = await conn.execute('SELECT course_id FROM courses WHERE course_id = ?', [courseId]);
    if (!course.length) return { error: 'Course not found', status: 404 };

    const [mod] = await conn.execute(
        'SELECT module_id FROM modules WHERE module_id = ? AND course_id = ?',
        [moduleId, courseId]
    );
    if (!mod.length) return { error: 'Module not found for the specified course', status: 404 };

    const [users] = await conn.execute(
        `SELECT user_id, role, status FROM users WHERE user_id IN (${staffIds.map(() => '?').join(', ')})`,
        staffIds
    );
    const byId = new Map(users.map((u) => [Number(u.user_id), u]));
    for (const id of staffIds) {
        const u = byId.get(Number(id));
        if (!u) return { error: `Staff member with ID ${id} not found`, status: 400 };
        if (String(u.role).toLowerCase() !== 'staff') return { error: `User with ID ${id} is not a staff member`, status: 400 };
        if (String(u.status).toLowerCase() !== 'active') return { error: `Staff member with ID ${id} is inactive`, status: 400 };
    }
    return null;
}

async function findOverlap({ staffIds, scheduleDate, startTime, endTime, excludeScheduleId = null, excludeWeeklyId = null }, conn) {
    const params = [scheduleDate, normTime(endTime), normTime(startTime), ...staffIds];
    let sql = `
        SELECT s.schedule_id, s.schedule_date, s.start_time, s.end_time, u.name AS staff_name
        FROM schedules s
        JOIN schedule_staff ss ON ss.schedule_id = s.schedule_id
        JOIN users u ON u.user_id = ss.staff_id
        WHERE s.schedule_date = ? AND s.status <> 'cancelled'
          AND s.start_time < ? AND s.end_time > ?
          AND ss.staff_id IN (${staffIds.map(() => '?').join(', ')})`;
    if (excludeScheduleId !== null) { params.push(excludeScheduleId); sql += ' AND s.schedule_id <> ?'; }
    if (excludeWeeklyId !== null) { params.push(excludeWeeklyId); sql += ' AND (s.weekly_schedule_id IS NULL OR s.weekly_schedule_id <> ?)'; }
    const [rows] = await conn.execute(`${sql} LIMIT 1`, params);
    return rows[0]
        ? { error: `Schedule overlaps with session ${rows[0].schedule_id} for ${rows[0].staff_name} on ${rows[0].schedule_date} (${rows[0].start_time}-${rows[0].end_time})`, status: 409 }
        : null;
}

async function checkWeeklyOverlaps(sessions, dates, excludeWeeklyId, conn) {
    for (const scheduleDate of dates) {
        for (const s of sessions) {
            const err = await findOverlap({ staffIds: s.staffIds, scheduleDate, startTime: s.startTime, endTime: s.endTime, excludeWeeklyId }, conn);
            if (err) return err;
        }
    }
    return null;
}

async function hasLogs(whereSql, id, conn) {
    const [rows] = await conn.execute(whereSql, [id]);
    return rows.length > 0;
}

async function assignStaff(scheduleId, staffIds, conn) {
    const valuesSql = staffIds.map(() => '(?, ?)').join(', ');
    await conn.execute(
        `INSERT INTO schedule_staff (schedule_id, staff_id) VALUES ${valuesSql}`,
        staffIds.flatMap((id) => [scheduleId, id])
    );
}

async function insertGeneratedSessions(weeklyScheduleId, payload, dates, createdBy, conn) {
    let generatedSessions = 0;
    let generatedAssignments = 0;
    for (const scheduleDate of dates) {
        for (const s of payload.sessions) {
            const [res] = await conn.execute(
                `INSERT INTO schedules (weekly_schedule_id, course_id, module_id, schedule_date, start_time, end_time, session_type, topic, status, created_by)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'scheduled', ?)`,
                [weeklyScheduleId, payload.courseId, payload.moduleId, scheduleDate, normTime(s.startTime), normTime(s.endTime), s.sessionType, s.topic ?? null, createdBy]
            );
            await assignStaff(res.insertId, s.staffIds, conn);
            generatedSessions += 1;
            generatedAssignments += s.staffIds.length;
        }
    }
    return { generatedSessions, generatedAssignments };
}

async function getScheduleById(scheduleId, conn = db) {
    const [rows] = await conn.execute(`${SCHEDULE_SELECT} WHERE s.schedule_id = ?`, [scheduleId]);
    return rows.length ? (await attachStaff(rows, conn))[0] : null;
}

async function getAllSchedules() {
    const [rows] = await db.execute(`${SCHEDULE_SELECT} ORDER BY s.schedule_date ASC, s.start_time ASC`);
    return attachStaff(rows);
}

async function getMySchedules(staffId) {
    const [rows] = await db.execute(
        `SELECT s.*, c.course_name, m.module_name
         FROM schedules s
         JOIN schedule_staff ss ON ss.schedule_id = s.schedule_id
         JOIN courses c ON c.course_id = s.course_id
         JOIN modules m ON m.module_id = s.module_id
         WHERE ss.staff_id = ?
         ORDER BY s.schedule_date ASC, s.start_time ASC`,
        [staffId]
    );
    return attachStaff(rows);
}

async function isStaffAssigned(scheduleId, staffId) {
    const [rows] = await db.execute(
        'SELECT assignment_id FROM schedule_staff WHERE schedule_id = ? AND staff_id = ? LIMIT 1',
        [scheduleId, staffId]
    );
    return rows.length > 0;
}

async function saveDailySchedule(payload, scheduleId = null) {
    return db.withTransaction(async (conn) => {
        if (scheduleId !== null) {
            const [exists] = await conn.execute('SELECT schedule_id FROM schedules WHERE schedule_id = ? FOR UPDATE', [scheduleId]);
            if (!exists.length) return { error: 'Schedule not found', status: 404 };
            if (await hasLogs('SELECT log_id FROM teaching_logs WHERE schedule_id = ? LIMIT 1', scheduleId, conn)) {
                return { error: 'Schedule with teaching logs cannot be modified', status: 409 };
            }
        }

        const refErr = await checkRefsAndStaff(payload.courseId, payload.moduleId, payload.staffIds, conn);
        if (refErr) return refErr;

        if (payload.status !== 'cancelled') {
            const overlapErr = await findOverlap({ ...payload, excludeScheduleId: scheduleId }, conn);
            if (overlapErr) return overlapErr;
        }

        let targetId = scheduleId;
        const fields = [payload.courseId, payload.moduleId, payload.scheduleDate, normTime(payload.startTime), normTime(payload.endTime), payload.sessionType, payload.topic ?? null, payload.status ?? 'scheduled'];
        if (scheduleId === null) {
            const [res] = await conn.execute(
                `INSERT INTO schedules (course_id, module_id, schedule_date, start_time, end_time, session_type, topic, status, created_by)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [...fields, payload.createdBy]
            );
            targetId = res.insertId;
        } else {
            await conn.execute(
                `UPDATE schedules SET course_id = ?, module_id = ?, schedule_date = ?, start_time = ?,
                 end_time = ?, session_type = ?, topic = ?, status = ? WHERE schedule_id = ?`,
                [...fields, scheduleId]
            );
            await conn.execute('DELETE FROM schedule_staff WHERE schedule_id = ?', [scheduleId]);
        }

        await assignStaff(targetId, payload.staffIds, conn);
        return { data: await getScheduleById(targetId, conn) };
    });
}

async function deleteDailySchedule(scheduleId) {
    return db.withTransaction(async (conn) => {
        const [exists] = await conn.execute('SELECT schedule_id FROM schedules WHERE schedule_id = ? FOR UPDATE', [scheduleId]);
        if (!exists.length) return { error: 'Schedule not found', status: 404 };
        if (await hasLogs('SELECT log_id FROM teaching_logs WHERE schedule_id = ? LIMIT 1', scheduleId, conn)) {
            return { error: 'Schedule with teaching logs cannot be deleted', status: 409 };
        }
        await conn.execute('DELETE FROM schedules WHERE schedule_id = ?', [scheduleId]);
        return { data: true };
    });
}

async function getAllWeeklySchedules() {
    const [rows] = await db.execute(`${WEEKLY_SELECT} ORDER BY ws.start_date DESC, ws.weekly_schedule_id DESC`);
    return rows.map(formatWeekly);
}

async function getWeeklyScheduleById(weeklyId, conn = db) {
    const [rows] = await conn.execute(`${WEEKLY_SELECT} WHERE ws.weekly_schedule_id = ?`, [weeklyId]);
    if (!rows.length) return null;
    const [sessions] = await conn.execute(
        `${SCHEDULE_SELECT} WHERE s.weekly_schedule_id = ? ORDER BY s.schedule_date ASC, s.start_time ASC`,
        [weeklyId]
    );
    return { ...formatWeekly(rows[0]), daily_sessions: await attachStaff(sessions, conn) };
}

async function saveWeeklySchedule(payload, dates, weeklyId = null) {
    return db.withTransaction(async (conn) => {
        let createdBy = payload.createdBy;
        if (weeklyId !== null) {
            const [exists] = await conn.execute(
                'SELECT weekly_schedule_id, created_by FROM weekly_schedules WHERE weekly_schedule_id = ? FOR UPDATE',
                [weeklyId]
            );
            if (!exists.length) return { error: 'Weekly schedule not found', status: 404 };
            if (await hasLogs(
                'SELECT tl.log_id FROM teaching_logs tl JOIN schedules s ON s.schedule_id = tl.schedule_id WHERE s.weekly_schedule_id = ? LIMIT 1',
                weeklyId,
                conn
            )) {
                return { error: 'Weekly schedule cannot be updated because a generated session has teaching logs', status: 409 };
            }
            createdBy = createdBy ?? exists[0].created_by;
        }

        const allStaffIds = [...new Set(payload.sessions.flatMap((s) => s.staffIds))];
        const refErr = await checkRefsAndStaff(payload.courseId, payload.moduleId, allStaffIds, conn);
        if (refErr) return refErr;

        const overlapErr = await checkWeeklyOverlaps(payload.sessions, dates, weeklyId, conn);
        if (overlapErr) return overlapErr;

        const fields = [payload.courseId, payload.moduleId, payload.startDate, payload.endDate, JSON.stringify(payload.workingDays), JSON.stringify(payload.sessions)];
        let targetId = weeklyId;
        if (weeklyId === null) {
            const [res] = await conn.execute(
                `INSERT INTO weekly_schedules (course_id, module_id, start_date, end_date, working_days, sessions_template, created_by)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [...fields, createdBy]
            );
            targetId = res.insertId;
        } else {
            await conn.execute(
                `UPDATE weekly_schedules SET course_id = ?, module_id = ?, start_date = ?, end_date = ?,
                 working_days = ?, sessions_template = ? WHERE weekly_schedule_id = ?`,
                [...fields, weeklyId]
            );
            await conn.execute('DELETE FROM schedules WHERE weekly_schedule_id = ?', [weeklyId]);
        }

        const counts = await insertGeneratedSessions(targetId, payload, dates, createdBy, conn);
        return { data: { weeklySchedule: await getWeeklyScheduleById(targetId, conn), ...counts } };
    });
}

async function deleteWeeklySchedule(weeklyId) {
    return db.withTransaction(async (conn) => {
        const [exists] = await conn.execute('SELECT weekly_schedule_id FROM weekly_schedules WHERE weekly_schedule_id = ? FOR UPDATE', [weeklyId]);
        if (!exists.length) return { error: 'Weekly schedule not found', status: 404 };
        if (await hasLogs(
            'SELECT tl.log_id FROM teaching_logs tl JOIN schedules s ON s.schedule_id = tl.schedule_id WHERE s.weekly_schedule_id = ? LIMIT 1',
            weeklyId,
            conn
        )) {
            return { error: 'Weekly schedule cannot be deleted because a generated session has teaching logs', status: 409 };
        }
        await conn.execute('DELETE FROM weekly_schedules WHERE weekly_schedule_id = ?', [weeklyId]);
        return { data: true };
    });
}

module.exports = {
    createDailySchedule: (payload) => saveDailySchedule(payload),
    updateDailySchedule: (id, payload) => saveDailySchedule(payload, id),
    deleteDailySchedule,
    getAllSchedules,
    getMySchedules,
    getScheduleById,
    isStaffAssigned,
    createWeeklySchedule: (payload, dates) => saveWeeklySchedule(payload, dates),
    updateWeeklySchedule: (id, payload, dates) => saveWeeklySchedule(payload, dates, id),
    deleteWeeklySchedule,
    getAllWeeklySchedules,
    getWeeklyScheduleById,
};
