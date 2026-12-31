const express = require("express");
const router = express.Router();
const logController =
    require("../controller/logController");
const { auth, allow } =
    require("../middlewares/authMiddleware");
router.get(
    "/all",
    auth,
    allow("admin"),
    logController.getAllLogs
);
router.get(
    "/my",
    auth,
    allow("staff"),
    logController.getMyLogs
);
router.get(
    "/:logId",
    auth,
    allow("admin", "staff"),
    logController.getLogById
);
router.put(
    "/:logId/review",
    auth,
    allow("admin"),
    logController.reviewLog
);
router.put(
    "/:logId",
    auth,
    allow("staff"),
    logController.updateLog
);
router.delete(
    "/:logId",
    auth,
    allow("staff"),
    logController.deleteLog
);
router.post(
    "/add",
    auth,
    allow("staff"),
    logController.createLog
);
module.exports = router;