const express = require("express");
const { auth, allow } = require("../middlewares/authMiddleware.js");
const router = express.Router();

const { addUser,
    getAllUsers,
    getUserById,
    updateUser,
    deactivateUser, activateUser } = require("../controller/userController.js");
router.use(auth);

//Create User
router.post("/add", allow("admin"), addUser);

// Get All Users
router.get("/all", allow("admin"), getAllUsers);

//Get user by id
router.get("/:staffId", allow("admin"), getUserById);

//Update user
router.put("/update/:staffId", allow("admin"), updateUser);

//Delete user
router.delete("/deactivate/:staffId", allow("admin"), deactivateUser);

router.put("/activate/:staffId", allow("admin"), activateUser);
module.exports = router;