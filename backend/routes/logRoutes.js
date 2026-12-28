const express = require("express");

const router = express.Router();

const logController =
    require("../controller/logController");

const { auth } =
    require("../middlewares/authMiddleware");

router.post(
    "/",
    auth,
    logController.createLog
);

module.exports = router;