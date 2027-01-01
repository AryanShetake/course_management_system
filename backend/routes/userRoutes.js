const express = require("express");
const db = require("../config/db");
const { success, error } = require("../utils/apiResponse");
const {auth,allow}=require("../middlewares/authMiddleware.js");
const router = express.Router();
 
const {addUser,
    getAllUsers,
    getUserById,
    updateUser,
    updateStatus,
    deleteUser} = require("../controller/userController.js");

    router.use("/staff",auth);

//Create User
router.post("/staff/add",allow("admin"),addUser);

// Get All Users
router.get("/staff/all",allow("admin"),getAllUsers);

//Get user by id
router.get("/staff/:staffId",allow("admin"),getUserById);

//Update user
router.put("/staff/update/:staffId",allow("admin"),updateUser);

//Update Status
router.patch("/staff/:status",allow("admin"),updateStatus);

//Delete user
router.delete("/staff/deactivate/:staffId",allow("admin"),deleteUser);

module.exports = router;