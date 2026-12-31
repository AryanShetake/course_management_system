const express = require("express");
const db = require("../config/db");
const { success, error } = require("../utils/apiResponse");
const router = express.Router();

const{
    addModule,
    getModulesByCourseId,
    getModuleById,
    updateModule,
    deleteModule
}= require("../controller/moduleController.js");

//Create Module
router.post("/module/add",addModule);

//Get module By course Id
router.get("/module/course/:courseId",getModulesByCourseId);

//Get module by Id
router.get("/module/:moduleId",getModuleById);

//Update Module
router.put("/module/:moduleId",updateModule);

//Delete Module
router.delete("/module/:moduleId",deleteModule);

module.exports = router;

