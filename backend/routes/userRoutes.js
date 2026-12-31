const express = require("express");
const db = require("../config/db");
const { success, error } = require("../utils/apiResponse");
const router = express.Router();
 
const {createUser,
    getAllUsers,
    getUserById,
    updateUser,
    updateStatus,
    deleteUser} = require("../controller/userController.js");

//Create User
router.post("/",createUser);

// Get All Users
router.get("/",getAllUsers);

//Get user by id
router.get("/",getUserById);

//Update user
router.put("/",updateUser);

//Update Status
router.patch("/",updateStatus);

//Delete user
router.delete("/",deleteUser);

module.exports = router;