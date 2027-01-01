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
router.post("/module/add",allow("admin"),addModule);

//Get module By course Id
router.get("/module/course/:courseId",allow("admin"),allow("staff"),getModulesByCourseId);

//Get module by Id
router.get("/module/:moduleId",allow("admin"),allow("staff"),getModuleById);

//Update Module
router.put("/module/:moduleId",allow("admin"),updateModule);

//Delete Module
router.delete("/module/:moduleId",allow("admin"),deleteModule);

module.exports = router;

