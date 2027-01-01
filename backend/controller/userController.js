const userModel = require("../models/userModels");
const bcrypt = require("bcryptjs");
const { success, error } = require("../utils/apiResponse.js");
const addUser = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            designation,
            role,
            status
        } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json(error("Name, email and password are required"));
        }
        const userRole = String(role ?? "staff").toLowerCase();
        const userStatus = String(status ?? "active").toLowerCase();
        if (!["admin", "staff"].includes(userRole)) {
            return res.status(400).json(error("Role must be admin or staff"));
        }
        if (!["active", "inactive"].includes(userStatus)) {
            return res.status(400).json(error("Status must be active or inactive"));
        }
        // Hash the password
        const hashedPassword = await bcrypt.hash(String(password), 10);
        const result = await userModel.createUser({
            name,
            email,
            password: hashedPassword,
            phone: phone ?? null,
            designation: designation ?? null,
            role: userRole,
            status: userStatus
        });
        return res.status(201).json(
            success({
                message: "Staff created successfully",
                user_id: result.insertId
            })
        );
    } catch (err) {
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json(error("Email already exists"));
        }
        console.error(err);
        return res.status(500).json(error("Internal server error"));
    }
};
// Get ALL users
const getAllUsers = async (req, res) => {
    try {
        const users = await userModel.getAllUsers();
        return res.status(200).json(success(users));
    } catch (err) {
        console.error(err);
        return res.status(500).json(error("Internal server error"));
    }
};

// Get User by Id
const getUserById = async (req, res) => {
    try {
        const id = req.params.staffId;
        const user = await userModel.getUserById(id);
        if (!user) {
            return res.status(404).json(error("Staff not found"));
        }
        return res.status(200).json(success(user));
    } catch (err) {
        console.error(err);
        return res.status(500).json(error("Internal server error"));
    }
};
// Update user
const updateUser = async (req, res) => {
    try {
        const id = req.params.staffId;
        const existing = await userModel.getUserById(id);
        if (!existing) {
            return res.status(404).json(error("Staff not found"));
        }
        const user = {
            name: req.body.name ?? existing.name,
            email: req.body.email ?? existing.email,
            phone: req.body.phone ?? existing.phone,
            designation: req.body.designation ?? existing.designation,
            role: String(req.body.role ?? existing.role).toLowerCase(),
            status: String(req.body.status ?? existing.status).toLowerCase()
        };

        if (!["admin", "staff"].includes(user.role)) {
            return res.status(400).json(error("Role must be admin or staff"));
        }
        if (!["active", "inactive"].includes(user.status)) {
            return res.status(400).json(error("Status must be active or inactive"));
        }
        await userModel.updateUser(id, user);
        return res.status(200).json(success({ message: "Staff updated successfully" }));
    } catch (err) {
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json(error("Email already exists"));
        }
        console.error(err);
        return res.status(500).json(error("Internal server error"));
    }
};
// Update status
const updateStatus = async (req, res) => {
    try {
        const id = req.params.staffId;
        const status = typeof req.body?.status === "string" ? req.body.status.toLowerCase() : "";
        if (!["active", "inactive"].includes(status)) {
            return res.status(400).json(error("Invalid status"));
        }
        const user = await userModel.getUserById(id);
        if (!user) {
            return res.status(404).json(error("Staff not found"));
        }
        await userModel.updateStatus(id, status);
        return res.status(200).json(success({ message: "Status updated successfully" }));
    } catch (err) {
        console.error(err);
        return res.status(500).json(error("Internal server error"));
    }
};
// Deactivate User 
const deactivateUser = async (req, res) => {
    try {
        const id = req.params.staffId;
        const existing = await userModel.getUserById(id);
        if (!existing) {
            return res.status(404).json(error("Staff not found"));
        }
        await userModel.updateStatus(id, "inactive");
        return res.status(200).json(success({ message: "Staff deactivated successfully" }));
    } catch (err) {
        console.error(err);
        return res.status(500).json(error("Internal server error"));
    }
};
// Reactivate User
const activateUser = async (req, res) => {
    try {
        const id = req.params.staffId;
        const existing = await userModel.getUserById(id);
        if (!existing) {
            return res.status(404).json(error("Staff not found"));
        }
        await userModel.updateStatus(id, "active");
        return res.status(200).json(success({ message: "Staff reactivated successfully" }));
    } catch (err) {
        console.error(err);
        return res.status(500).json(error("Internal server error"));
    }
};

module.exports = {
    addUser,
    getAllUsers,
    getUserById,
    updateUser,
    updateStatus,
    deactivateUser,
    activateUser
};
