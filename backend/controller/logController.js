const Log = require("../models/teachingLogModel.js");
const { calculateHours } = require("../utils/helpers.js");
const { success, error } = require("../utils/apiResponse");

const TIME_REGEX = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

exports.getAllLogs = async (req, res) => {
    const [logs] = await Log.getAllLogs();
    res.json(success(logs));
};

exports.getMyLogs = async (req, res) => {
    const [logs] = await Log.getMyLogs(req.user.user_id);
    res.json(success(logs));
};

exports.getLogById = async (req, res) => {
    const [logs] = await Log.getLogById(req.params.logId);
    const log = logs[0];
    if (
        !log ||
        (String(req.user.role).toLowerCase() === "staff" &&
            String(log.staff_id) !== String(req.user.user_id))
    ) {
        return res.status(404).json(error("Teaching log not found"));
    }
    res.json(success(log));
};

exports.createLog = async (req, res) => {
    try {
        const {
            scheduleId,
            topicsCovered,
            actualStartTime,
            actualEndTime,
            hoursCompleted,
            remarks
        } = req.body || {};

        if (
            !scheduleId ||
            typeof topicsCovered !== "string" ||
            !topicsCovered.trim() ||
            typeof actualStartTime !== "string" ||
            typeof actualEndTime !== "string" ||
            !TIME_REGEX.test(actualStartTime) ||
            !TIME_REGEX.test(actualEndTime)
        ) {
            return res.status(400).json(error("Please provide all required fields"));
        }

        const calculatedHours = calculateHours(actualStartTime, actualEndTime);
        const suppliedHours =
            hoursCompleted === undefined ? calculatedHours : Number(hoursCompleted);
        if (!Number.isFinite(suppliedHours) || suppliedHours <= 0) {
            return res.status(400).json(error("hoursCompleted must be greater than 0"));
        }

        if (!(await Log.isAssignedSchedule(scheduleId, req.user.user_id))) {
            return res.status(403).json(error("Schedule is not assigned to this staff member"));
        }

        const [result] = await Log.createLog({
            schedule_id: scheduleId,
            staff_id: req.user.user_id,
            topics_covered: topicsCovered.trim(),
            actual_start_time: actualStartTime,
            actual_end_time: actualEndTime,
            hours_completed: suppliedHours,
            remarks: remarks ?? null
        });

        res.status(201).json(
            success({
                message: "Teaching log submitted successfully",
                logId: result.insertId,
                hoursCompleted: suppliedHours,
                status: "pending"
            })
        );
    } catch (err) {
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json(error("Log already exists for this schedule"));
        }
        res.status(400).json(error(err.message));
    }
};

exports.updateLog = async (req, res) => {
    const {
        topicsCovered,
        actualStartTime,
        actualEndTime,
        remarks
    } = req.body || {};

    if (
        typeof topicsCovered !== "string" ||
        !topicsCovered.trim() ||
        typeof actualStartTime !== "string" ||
        typeof actualEndTime !== "string" ||
        !TIME_REGEX.test(actualStartTime) ||
        !TIME_REGEX.test(actualEndTime)
    ) {
        return res.status(400).json(error("Please provide topics and valid start and end times"));
    }

    let hours;
    try {
        hours = calculateHours(actualStartTime, actualEndTime);
    } catch (err) {
        return res.status(400).json(error(err.message));
    }

    const [result] = await Log.updateLog(req.params.logId, {
        staff_id: req.user.user_id,
        topics_covered: topicsCovered.trim(),
        actual_start_time: actualStartTime,
        actual_end_time: actualEndTime,
        hours_completed: hours,
        remarks: remarks ?? null
    });

    if (result.affectedRows === 0) {
        const [logs] = await Log.getLogById(req.params.logId);
        const log = logs[0];
        if (!log || String(log.staff_id) !== String(req.user.user_id)) {
            return res.status(404).json(error("Teaching log not found"));
        }
        if (!["pending", "rejected"].includes(String(log.status).toLowerCase())) {
            return res.status(409).json(error("Only pending or rejected logs can be updated"));
        }
    }

    res.json(
        success({
            message: "Teaching log updated successfully and set to pending",
            hoursCompleted: hours,
            status: "pending"
        })
    );
};

exports.deleteLog = async (req, res) => {
    const [result] = await Log.deleteLog(req.params.logId, req.user.user_id);
    if (result.affectedRows === 0) {
        const [logs] = await Log.getLogById(req.params.logId);
        const log = logs[0];
        if (!log || String(log.staff_id) !== String(req.user.user_id)) {
            return res.status(404).json(error("Teaching log not found"));
        }
        if (!["pending", "rejected"].includes(String(log.status).toLowerCase())) {
            return res.status(409).json(error("Only pending or rejected logs can be deleted"));
        }
        return res.status(409).json(error("Teaching log could not be deleted"));
    }

    res.json(
        success({
            message: "Teaching log deleted successfully"
        })
    );
};

exports.reviewLog = async (req, res) => {
    const { status, rejectionReason } = req.body || {};
    const normalizedStatus = typeof status === "string" ? status.toLowerCase() : "";

    if (!["approved", "rejected"].includes(normalizedStatus)) {
        return res.status(400).json(error("Status must be approved or rejected"));
    }
    if (
        normalizedStatus === "rejected" &&
        (typeof rejectionReason !== "string" || !rejectionReason.trim())
    ) {
        return res.status(400).json(error("Rejection reason is required"));
    }

    const result = await Log.reviewLog(
        req.params.logId,
        normalizedStatus,
        req.user.user_id,
        normalizedStatus === "rejected" ? rejectionReason.trim() : null
    );

    if (result.outcome === "not_found") {
        return res.status(404).json(error("Teaching log not found"));
    }
    if (result.outcome === "not_pending") {
        return res.status(409).json(error("Only pending logs can be reviewed"));
    }

    res.json(
        success({
            message:
                normalizedStatus === "approved"
                    ? "Teaching log approved successfully"
                    : "Teaching log rejected successfully",
            status: normalizedStatus,
            sessionCompleted: result.sessionCompleted
        })
    );
};
