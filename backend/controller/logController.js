const Log = require("../models/teachingLogModel.js");

const { calculateHours } =require('../utils/helpers.js');

exports.createLog = async (req, res) => {

    try {

        // 1. Get data from frontend
        const {
            schedule_id,
            topics_covered,
            actual_start_time,
            actual_end_time,
            remarks
        } = req.body;


        // 2. Validate required fields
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


        // 3. Calculate completed hours
        const hours = calculateHours(
            actual_start_time,
            actual_end_time
        );


        // 4. Prepare data
        const data = {
            schedule_id,
            staff_id: req.user.id,
            topics_covered,
            actual_start_time,
            actual_end_time,
            hours_completed: hours,
            remarks
        };


        // 5. Save in database
        await Log.createLog(data);


        // 6. Send response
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