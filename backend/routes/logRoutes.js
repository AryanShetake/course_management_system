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
    "/my",
    auth,
    allow("STAFF"),
    logController.getMyLogs
);
router.get(
    "/:logId",
    auth,
    allow("ADMIN", "STAFF"),
    logController.getLogById
);
router.put(
    "/:logId/review",
    auth,
    allow("ADMIN"),
    logController.reviewLog
);
router.put(
    "/:logId",
    auth,
    allow("STAFF"),
    logController.updateLog
);
router.delete(
    "/:logId",
    auth,
    allow("STAFF"),
    logController.deleteLog
);
router.post(
    "/add",
    auth,
    allow("STAFF"),
    logController.createLog
);
module.exports = router;