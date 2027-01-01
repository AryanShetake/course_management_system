const model = require('../models/scheduleModel');
const { success, error } = require('../utils/apiResponse');

const SESSION_TYPES = ['theory', 'lab', 'practical'];
const STATUSES = ['scheduled', 'completed', 'missed', 'cancelled'];
const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const TIME_RE = /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/;

const isId = (v) => /^\d+$/.test(String(v)) && Number(v) > 0;
const isTime = (t) => typeof t === 'string' && TIME_RE.test(t);
const toMins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const isDate = (d) => {
    if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
    const dt = new Date(`${d}T00:00:00Z`);
    return !Number.isNaN(dt.getTime()) && dt.toISOString().slice(0, 10) === d;
};
const validTopic = (t) => t === undefined || t === null || (typeof t === 'string' && t.length <= 255);

function parseStaffIds(body = {}) {
    const raw = body.staffIds !== undefined ? body.staffIds : body.staffId !== undefined ? [body.staffId] : null;
    if (!Array.isArray(raw) || !raw.length) return { message: 'staffIds (non-empty array) or staffId is required' };
    const seen = new Set();
    const staffIds = [];
    for (const id of raw) {
        if (!isId(id)) return { message: 'All staff IDs must be positive integers' };
        const n = Number(id);
        if (seen.has(n)) return { message: `Duplicate staff ID ${n} is not allowed` };
        seen.add(n);
        staffIds.push(n);
    }
    return { staffIds };
}

function validateSession(s = {}, prefix = '') {
    const staff = parseStaffIds(s);
    if (staff.message) return { message: `${prefix}${staff.message}` };
    if (!isTime(s.startTime) || !isTime(s.endTime)) return { message: `${prefix}startTime and endTime must be valid times (HH:MM)` };
    if (toMins(s.endTime) <= toMins(s.startTime)) return { message: `${prefix}endTime must be after startTime` };
    const sessionType = typeof s.sessionType === 'string' ? s.sessionType.toLowerCase() : '';
    if (!SESSION_TYPES.includes(sessionType)) return { message: `${prefix}sessionType must be theory, lab, or practical` };
    if (!validTopic(s.topic)) return { message: `${prefix}topic must be a string up to 255 characters` };
    return { data: { staffIds: staff.staffIds, startTime: s.startTime, endTime: s.endTime, sessionType, topic: s.topic ?? null } };
}

function validateDaily(body = {}) {
    if (!isId(body.courseId) || !isId(body.moduleId)) return { message: 'Valid courseId and moduleId are required' };
    if (!isDate(body.scheduleDate)) return { message: 'scheduleDate must be a valid date (YYYY-MM-DD)' };
    const session = validateSession(body);
    if (session.message) return session;
    const status = body.status === undefined ? 'scheduled' : typeof body.status === 'string' ? body.status.toLowerCase() : '';
    if (!STATUSES.includes(status)) return { message: 'status must be scheduled, completed, missed, or cancelled' };
    return { data: { courseId: Number(body.courseId), moduleId: Number(body.moduleId), scheduleDate: body.scheduleDate, ...session.data, status } };
}

function validateWeekly(body = {}) {
    const { courseId, moduleId, startDate, endDate, workingDays, sessions } = body || {};
    if (!isId(courseId) || !isId(moduleId)) return { message: 'Valid courseId and moduleId are required' };
    if (!isDate(startDate) || !isDate(endDate)) return { message: 'startDate and endDate must be valid dates (YYYY-MM-DD)' };
    if (endDate < startDate) return { message: 'endDate cannot be earlier than startDate' };

    const start = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);
    if (Math.floor((end - start) / 86400000) + 1 > 7) {
        return { message: 'A weekly schedule can cover at most 7 consecutive calendar days' };
    }
    if (!Array.isArray(workingDays) || !workingDays.length) return { message: 'workingDays must be a non-empty array' };

    const daySet = new Set();
    for (const day of workingDays) {
        const d = typeof day === 'string' ? day.toLowerCase() : '';
        if (!WEEKDAYS.includes(d)) return { message: `Invalid working day: ${day}` };
        if (daySet.has(d)) return { message: `Duplicate working day: ${d}` };
        daySet.add(d);
    }

    const generatedDates = [];
    for (let cur = new Date(start); cur <= end; cur.setUTCDate(cur.getUTCDate() + 1)) {
        if (daySet.has(WEEKDAYS[cur.getUTCDay()])) generatedDates.push(cur.toISOString().slice(0, 10));
    }
    if (!generatedDates.length) return { message: 'No working days fall within the selected date range' };
    if (!Array.isArray(sessions) || !sessions.length) return { message: 'sessions must be a non-empty array' };

    const normSessions = [];
    for (let i = 0; i < sessions.length; i += 1) {
        const s = validateSession(sessions[i], `Session ${i + 1}: `);
        if (s.message) return s;
        normSessions.push(s.data);
    }
    for (let i = 0; i < normSessions.length; i += 1) {
        for (let j = i + 1; j < normSessions.length; j += 1) {
            const [a, b] = [normSessions[i], normSessions[j]];
            if (toMins(a.startTime) < toMins(b.endTime) && toMins(a.endTime) > toMins(b.startTime) && a.staffIds.some((id) => b.staffIds.includes(id))) {
                return { message: `Session ${i + 1} and session ${j + 1} overlap for an assigned staff member` };
            }
        }
    }
    return {
        data: { courseId: Number(courseId), moduleId: Number(moduleId), startDate, endDate, workingDays: [...daySet], sessions: normSessions },
        generatedDates,
    };
}

const send = (res, result, okCode = 200, okData = result.data) =>
    result.error ? res.status(result.status).json(error(result.error)) : res.status(okCode).json(success(okData));

const withValidParam = (param, label, fn) => async (req, res) => {
    const val = req.params[param];
    if (!isId(val)) return res.status(400).json(error(`Invalid ${label}`));
    return fn(req, res, Number(val));
};

// Daily schedule handlers
exports.createDailySchedule = async (req, res) => {
    const v = validateDaily(req.body);
    if (v.message) return res.status(400).json(error(v.message));
    return send(res, await model.createDailySchedule({ ...v.data, createdBy: req.user.user_id }), 201);
};
exports.getAllSchedules = async (req, res) => res.json(success(await model.getAllSchedules()));
exports.getMySchedules = async (req, res) => res.json(success(await model.getMySchedules(req.user.user_id)));
exports.getScheduleById = withValidParam('scheduleId', 'schedule ID', async (req, res, id) => {
    const schedule = await model.getScheduleById(id);
    if (!schedule) return res.status(404).json(error('Schedule not found'));
    if (String(req.user.role).toLowerCase() === 'staff' && !(await model.isStaffAssigned(id, req.user.user_id))) {
        return res.status(403).json(error('Access denied'));
    }
    return res.json(success(schedule));
});
exports.updateDailySchedule = withValidParam('scheduleId', 'schedule ID', async (req, res, id) => {
    const v = validateDaily(req.body);
    if (v.message) return res.status(400).json(error(v.message));
    return send(res, await model.updateDailySchedule(id, v.data));
});
exports.deleteDailySchedule = withValidParam('scheduleId', 'schedule ID', async (req, res, id) =>
    send(res, await model.deleteDailySchedule(id), 200, 'Daily schedule deleted successfully')
);

// Weekly schedule handlers
exports.createWeeklySchedule = async (req, res) => {
    const v = validateWeekly(req.body);
    if (v.message) return res.status(400).json(error(v.message));
    return send(res, await model.createWeeklySchedule({ ...v.data, createdBy: req.user.user_id }, v.generatedDates), 201);
};
exports.getAllWeeklySchedules = async (req, res) => res.json(success(await model.getAllWeeklySchedules()));
exports.getWeeklyScheduleById = withValidParam('weeklyScheduleId', 'weekly schedule ID', async (req, res, id) => {
    const weekly = await model.getWeeklyScheduleById(id);
    return weekly ? res.json(success(weekly)) : res.status(404).json(error('Weekly schedule not found'));
});
exports.updateWeeklySchedule = withValidParam('weeklyScheduleId', 'weekly schedule ID', async (req, res, id) => {
    const v = validateWeekly(req.body);
    if (v.message) return res.status(400).json(error(v.message));
    return send(res, await model.updateWeeklySchedule(id, { ...v.data, createdBy: req.user.user_id }, v.generatedDates));
});
exports.deleteWeeklySchedule = withValidParam('weeklyScheduleId', 'weekly schedule ID', async (req, res, id) =>
    send(res, await model.deleteWeeklySchedule(id), 200, 'Weekly schedule and its generated daily sessions deleted successfully')
);
