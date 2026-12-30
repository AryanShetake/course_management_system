const Log = require("../models/teachingLogModel.js");
const { calculateHours } =require('../utils/helpers.js');
const { success } = require("../utils/apiResponse");
exports.getAllLogs = async (req, res) => {
    const [logs] = await Log.getAllLogs();
    res.json(success(logs));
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