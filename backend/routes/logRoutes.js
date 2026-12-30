const express = require("express");
const router = express.Router();
const logController =
    require("../controller/logController");
const { auth, allow } =
    require("../middlewares/authMiddleware");
router.get(
    "/all",
    auth,
    allow("ADMIN"),
    logController.getAllLogs
);
router.get(
    "/:logId",
    auth,
    allow("ADMIN", "STAFF"),
    logController.getLogById
);
router.put(
    "/:logId",
    auth,
    allow("STAFF"),
    logController.updateLog
);
router.post(
    "/",
    auth,
    logController.createLog
);
module.exports = router;