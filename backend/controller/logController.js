const Log = require("../models/teachingLogModel.js");
const { calculateHours } =require('../utils/helpers.js');
const { success, error } = require("../utils/apiResponse");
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
    if (!log || (
        req.user.role === "STAFF" &&
        String(log.staff_id) !== String(req.user.user_id)
    )) {
        return res.status(404).json(error("Teaching log not found"));
    }
    res.json(success(log));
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
        !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(actualStartTime) ||
        !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(actualEndTime)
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
        topics_covered: topicsCovered,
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
        if (!["PENDING", "REJECTED"].includes(log.status)) {
            return res.status(409).json(error("Only pending or rejected logs can be updated"));
        }
    }

    res.json({
        message: "Teaching log updated successfully and set to pending",
        hours_completed: hours,
        status: "PENDING"
    });
};
exports.deleteLog = async (req, res) => {
    const [result] = await Log.deleteLog(req.params.logId, req.user.user_id);
    if (result.affectedRows === 0) {
        const [logs] = await Log.getLogById(req.params.logId);
        const log = logs[0];
        if (!log || String(log.staff_id) !== String(req.user.user_id)) {
            return res.status(404).json(error("Teaching log not found"));
        }
        if (!["PENDING", "REJECTED"].includes(log.status)) {
            return res.status(409).json(error("Only pending or rejected logs can be deleted"));
        }
        return res.status(409).json(error("Teaching log could not be deleted"));
    }

    res.json({
        message: "Teaching log deleted successfully"
    });
};
exports.reviewLog = async (req, res) => {
    const { status, rejectionReason } = req.body || {};
    const normalizedStatus = typeof status === "string"
        ? status.toUpperCase()
        : "";
    if (!["APPROVED", "REJECTED"].includes(normalizedStatus)) {
        return res.status(400).json(error("Status must be approved or rejected"));
    }
    if (
        normalizedStatus === "REJECTED" &&
        (typeof rejectionReason !== "string" || !rejectionReason.trim())
    ) {
        return res.status(400).json(error("Rejection reason is required"));
    }

    const result = await Log.reviewLog(
        req.params.logId,
        normalizedStatus,
        req.user.user_id,
        normalizedStatus === "REJECTED" ? rejectionReason.trim() : null
    );
    if (result.outcome === "not_found") {
        return res.status(404).json(error("Teaching log not found"));
    }
    if (result.outcome === "not_pending") {
        return res.status(409).json(error("Only pending logs can be reviewed"));
    }

    res.json({
        message: normalizedStatus === "APPROVED"
            ? "Teaching log approved successfully"
            : "Teaching log rejected successfully",
        status: normalizedStatus.toLowerCase(),
        sessionCompleted: result.sessionCompleted
    });
};
exports.createLog = async (req, res) => {
    try {
        const {
            schedule_id,
            topics_covered,
            actual_start_time,
            actual_end_time,
            remarks
        } = req.body;
        if (
            !schedule_id ||
            !topics_covered ||
            !actual_start_time ||
            !actual_end_time
        ) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }
        const hours = calculateHours(
            actual_start_time,
            actual_end_time
        );
        const data = {
            schedule_id,
            staff_id: req.user.id,
            topics_covered,
            actual_start_time,
            actual_end_time,
            hours_completed: hours,
            remarks
        };
        await Log.createLog(data);
        res.status(201).json({
            message: "Teaching log submitted successfully",
            hours_completed: hours,
            status: "PENDING"
        });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Log already exists for this schedule"
            });
        }
        res.status(400).json({
            message: error.message
        });
    }
};