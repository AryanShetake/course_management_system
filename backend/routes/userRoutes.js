const express = require("express");
const db = require("../config/db");
const { success, error } = require("../utils/apiResponse");
const router = express.Router();
 
const {addUser,
    getAllUsers,
    getUserById,
    updateUser,
    updateStatus,
    deleteUser} = require("../controller/userController.js");

//Create User
router.post("/staff/add",addUser);

// Get All Users
router.get("/staff/all",getAllUsers);

//Get user by id
router.get("/staff/:staffId",getUserById);

//Update user
router.put("/staff/update/:staffId",updateUser);

//Update Status
router.patch("/staff/:status",updateStatus);

//Delete user
router.delete("/staff/deactivate/:staffId",deleteUser);

module.exports = router;