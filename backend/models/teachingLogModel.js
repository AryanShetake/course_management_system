
const db = require("../config/db");
exports.getAllLogs = async () => {
    return db.execute("SELECT * FROM teaching_logs");
};
exports.getMyLogs = async (staffId) => {
    return db.execute(
        "SELECT * FROM teaching_logs WHERE staff_id = ? ORDER BY submitted_at DESC",
        [staffId]
    );
};
exports.getLogById = async (id) => {
    return db.execute("SELECT * FROM teaching_logs WHERE log_id = ?", [id]);
};
exports.isAssignedSchedule = async (scheduleId, staffId) => {
    const [rows] = await db.execute(
        "SELECT schedule_id FROM schedules WHERE schedule_id = ? AND staff_id = ?",
        [scheduleId, staffId]
    );
    return rows.length > 0;
};
exports.createLog = async (data) => {
     const sql = `
        INSERT INTO teaching_logs
        (
            schedule_id,
            staff_id,
            topics_covered,
            actual_start_time,
            actual_end_time,
            hours_completed,
            remarks,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING')
    `;
    return db.execute(sql, [
        data.schedule_id,
        data.staff_id,
        data.topics_covered,
        data.actual_start_time,
        data.actual_end_time,
        data.hours_completed,
        data.remarks
    ]);
};
exports.updateLog = async (id, data) => {
     const sql = `
        UPDATE teaching_logs
        SET
            topics_covered = ?,
            actual_start_time = ?,
            actual_end_time = ?,
            hours_completed = ?,
            remarks = ?,
            status = 'PENDING',
            rejection_reason = NULL
        WHERE log_id = ?
        AND staff_id = ?
        AND status IN ('PENDING', 'REJECTED')
    `;
    return db.execute(sql, [
        data.topics_covered,
        data.actual_start_time,
        data.actual_end_time,
        data.hours_completed,
        data.remarks,
        id,
        data.staff_id
    ]);
};
exports.deleteLog = async (id, staff_id) => {
    const sql = `
        DELETE FROM teaching_logs
        WHERE log_id = ?
        AND staff_id = ?
        AND status IN ('PENDING', 'REJECTED')
    `;
 return db.execute(sql, [id, staff_id]);
};
exports.reviewLog = async (id, status, reviewedBy, rejectionReason) => {
    const pool = await db.getPool();
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const [logs] = await connection.execute(
            `SELECT tl.log_id, tl.schedule_id, tl.status AS log_status,
                    s.course_id, s.module_id, s.schedule_date, s.start_time,
                    s.end_time, s.session_type, s.topic
             FROM teaching_logs tl
             JOIN schedules s ON s.schedule_id = tl.schedule_id
             WHERE tl.log_id = ?`,
            [id]
        );
        const log = logs[0];
        if (!log) {
            await connection.rollback();
            return { outcome: "not_found", sessionCompleted: false };
        }

        const sessionValues = [
            log.course_id,
            log.module_id,
            log.schedule_date,
            log.start_time,
            log.end_time,
            log.session_type,
            log.topic
        ];
        const sessionWhere = `
            course_id <=> ?
            AND module_id <=> ?
            AND schedule_date <=> ?
            AND start_time <=> ?
            AND end_time <=> ?
            AND session_type <=> ?
            AND topic <=> ?
        `;
        const qualifiedSessionWhere = `
            s.course_id <=> ?
            AND s.module_id <=> ?
            AND s.schedule_date <=> ?
            AND s.start_time <=> ?
            AND s.end_time <=> ?
            AND s.session_type <=> ?
            AND s.topic <=> ?
        `;
        const [schedules] = await connection.execute(
            `SELECT schedule_id
             FROM schedules
             WHERE ${sessionWhere}
             ORDER BY schedule_id
             FOR UPDATE`,
            sessionValues
        );
        if (!schedules.length) {
            throw new Error("Scheduled session not found for teaching log");
        }
        const [currentLogs] = await connection.execute(
            "SELECT status FROM teaching_logs WHERE log_id = ? FOR UPDATE",
            [id]
        );
        if (!currentLogs[0]) {
            await connection.rollback();
            return { outcome: "not_found", sessionCompleted: false };
        }
        if (currentLogs[0].status !== "PENDING") {
            await connection.rollback();
            return { outcome: "not_pending", sessionCompleted: false };
        }
        const [updateResult] = await connection.execute(
            `UPDATE teaching_logs
             SET status = ?, rejection_reason = ?, reviewed_by = ?,
                 reviewed_at = CURRENT_TIMESTAMP
             WHERE log_id = ? AND status = 'PENDING'`,
            [status, rejectionReason, reviewedBy, id]
        );
        if (updateResult.affectedRows !== 1) {
            throw new Error("Teaching log review could not be saved");
        }
        let sessionCompleted = false;
        if (status === "APPROVED") {
            const [sessionLogs] = await connection.execute(
                `SELECT s.schedule_id, tl.log_id, tl.status AS log_status
                 FROM schedules s
                 LEFT JOIN teaching_logs tl
                   ON tl.schedule_id = s.schedule_id
                  AND tl.staff_id = s.staff_id
                 WHERE ${qualifiedSessionWhere}
                 ORDER BY s.schedule_id
                 FOR UPDATE`,
                sessionValues
            );
            sessionCompleted = sessionLogs.length > 0 &&
                sessionLogs.every(log => log.log_id !== null && log.log_status === "APPROVED");
            if (sessionCompleted) {
                await connection.execute(
                    `UPDATE schedules
                     SET status = 'completed'
                     WHERE ${sessionWhere}`,
                    sessionValues
                );
            }
        }
        await connection.commit();
        return { outcome: "reviewed", sessionCompleted };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};
