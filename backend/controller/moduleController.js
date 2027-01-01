const moduleModel = require("../models/moduleModels.js");
const { success, error } = require("../utils/apiResponse.js");
const addModule = async (req, res) => {
    try {
        const {
            course_id,
            module_name,
            description,
            planned_hours,
            status
        } = req.body;

        if (!course_id || !module_name || planned_hours == null) {
            return res.status(400).json({
                message: "Required fields are missing"
            });
        };

        if (planned_hours <= 0) {
            return res.status(400).json({
                message: "Planned hours must be greater than 0"
            });
        };

        const result = await moduleModel.createModule({
            course_id,
            module_name,
            description: description ?? null,
            planned_hours,
            status: status ?? "upcoming"
        });

        return res.status(201).json({
            message: "Module created successfully",
            module_id: result.insertId
        });

    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    };
};

//Get module by course Id
const getModulesByCourseId = async (req, res) => {
    try {
        const courseId = req.params.courseId;

        const modules = await moduleModel.getModulesByCourseId(courseId);

        return res.status(200).json(modules);

    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
};

//Get Module by Id
const getModuleById = async (req, res) => {
    try {
        const id = req.params.id;

        const module = await moduleModel.getModuleById(id);

        if (!module) {
            return res.status(404).json({
                message: "Module not found"
            });
        }

        return res.status(200).json(module);

    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });

    }
};

//Update Module
const updateModule = async (req, res) => {
    try {
        const id = req.params.id;

        const existing = await moduleModel.getModuleById(id);

        if (!existing) {
            return res.status(404).json({
                message: "Module not found"
            });
        }

        const data = {
            module_name: req.body.module_name ?? existing.module_name,
            description: req.body.description ?? existing.description,
            planned_hours: req.body.planned_hours ?? existing.planned_hours,
            status: req.body.status ?? existing.status
        };

        if (!Number.isFinite(Number(data.planned_hours)) ||
            Number(data.planned_hours) <= 0) {
            return res.status(400).json({
                message: "Invalid planned hours"
            });
        }

        await moduleModel.updateModule(id, data);

        return res.status(200).json({
            message: "Module updated successfully"
        });


    }
    catch (error) {
        return res.status(500).json({
            message: error.message
        });

    }

};

//Delete Module
const deleteModule = async (req, res) => {
    try {
        const id = req.params.id;

        const module = await moduleModel.getModuleById(id);

        if (!module) {
            return res.status(404).json({
                message: "Module not found"
            });
        }

        await moduleModel.deleteModule(id);

        return res.status(200).json({
            message: "Module deleted successfully"
        });

    } catch (err) {
        if (err.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(400).json({
                message: "Cannot delete module with existing schedules"
            });
        }

        return res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    addModule,
    getModulesByCourseId,
    getModuleById,
    updateModule,
    deleteModule
};