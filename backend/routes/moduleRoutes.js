const express = require("express");
const db = require("../config/db");
const { success, error } = require("../utils/apiResponse");
const router = express.Router();

const{
    createModule,
    getModulesByCourseId,
    getModuleById,
    updateModule,
    deleteModule
}= require("../controller/moduleController.js");

//Create Module
router.post("/",createModule);

//Get module By course Id
router.get("/",getModulesByCourseId);

//Get module by Id
router.get("/",getModuleById);

//Update Module
router.put("/",updateModule);

//Delete Module
router.delete("/",deleteModule);

module.exports = router;

