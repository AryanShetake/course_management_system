const moduleModel = require("../models/moduleModels.js");
const { success, error } = require("../utils/apiResponse.js");
const MODULE_STATUSES = ["upcoming", "ongoing", "completed"];
const addModule = async (req, res) => {
    try {
        const {
            courseId,
            moduleName,
            description,
            plannedHours,
            status
        } = req.body;
        if (!courseId || !moduleName || plannedHours == null) {
            return res.status(400).json(error("Required fields are missing"));
        }
        if (plannedHours <= 0) {
            return res.status(400).json({
                message: "Planned hours must be greater than 0"
            });
        };
        const result = await moduleModel.createModule({
            course_id: courseId,
            module_name: moduleName,
            description: description ?? null,
            planned_hours: Number(plannedHours),
            status: moduleStatus
        });
        return res.status(201).json(
            success({
                message: "Module created successfully",
                module_id: result.insertId
            })
        );
    } catch (err) {
        if (err.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(404).json(error("Course not found"));
        }
        return res.status(500).json(error(err.message));
    }
};
//Get module by course Id
const getModulesByCourseId = async (req, res) => {
    try {
        const courseId = req.params.courseId;

        const modules = await moduleModel.getModulesByCourseId(courseId);

        return res.status(200).json(modules);

    }
    catch (err) {
        return res.status(500).json(error(err.message));
    }
};
//Get Module by Id
const getModuleById = async (req, res) => {
    try {
        const id = req.params.moduleId;

        const module = await moduleModel.getModuleById(id);

        if (!module) {
            return res.status(404).json(error("Module not found"));
        }

        return res.status(200).json(success(module));
    } catch (err) {
        return res.status(500).json(error(err.message));
    }
};
//Update Module
const updateModule = async (req, res) => {
    try {
        const id = req.params.moduleId;
        const existing = await moduleModel.getModuleById(id);

        if (!existing) {
            return res.status(404).json(error("Module not found"));
        }

        const data = {
            module_name: req.body?.moduleName ?? existing.module_name,
            description: req.body?.description ?? existing.description,
            planned_hours: req.body?.plannedHours ?? existing.planned_hours,
            status: String(req.body?.status ?? existing.status).toLowerCase()
        };

        if (!Number.isFinite(Number(data.planned_hours)) || Number(data.planned_hours) <= 0) {
            return res.status(400).json(error("Invalid planned hours"));
        }

        await moduleModel.updateModule(id, data);
        return res.status(200).json(success({ message: "Module updated successfully" }));
    } catch (err) {
        return res.status(500).json(error(err.message));
    }
};

//Delete Module
const deleteModule = async (req, res) => {
    try {
        const id = req.params.moduleId;

        const module = await moduleModel.getModuleById(id);

        if (!module) {
            return res.status(404).json(error("Module not found"));
        }

        await moduleModel.deleteModule(id);
        return res.status(200).json(success({ message: "Module deleted successfully" }));
    } catch (err) {
        if (err.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json(error("Cannot delete module with existing schedules or weekly plans"));
        }

        return res.status(500).json(error(err.message));
    }
};

module.exports = {
    addModule,
    getModulesByCourseId,
    getModuleById,
    updateModule,
    deleteModule
};