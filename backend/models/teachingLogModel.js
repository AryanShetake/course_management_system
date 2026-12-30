
const db = require("../config/db");
exports.getAllLogs = async () => {
    return db.execute("SELECT * FROM teaching_logs");
};
exports.getLogById = async (id) => {
    return db.execute("SELECT * FROM teaching_logs WHERE id = ?", [id]);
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
        WHERE id = ?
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
        WHERE id = ?
        AND staff_id = ?
        AND status IN ('PENDING', 'REJECTED')
    `;
 return db.execute(sql, [id, staff_id]);
};
