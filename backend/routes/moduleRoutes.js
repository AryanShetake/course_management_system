const express = require("express");
const db = require("../config/db");
const { auth, allow } = require("../middlewares/authMiddleware.js");
const router = express.Router();

const {
    addModule,
    getModulesByCourseId,
    getModuleById,
    updateModule,
    deleteModule
} = require("../controller/moduleController.js");

router.use(auth);
//Create Module
router.post("/add", allow("admin"), addModule);

//Get module By course Id
router.get("/course/:courseId", allow("admin", "staff"), getModulesByCourseId);

//Get module by Id
router.get("/:moduleId", allow("admin", "staff"), getModuleById);

//Update Module
router.put("/:moduleId", allow("admin"), updateModule);

//Delete Module
router.delete("/:moduleId", allow("admin"), deleteModule);

module.exports = router;

