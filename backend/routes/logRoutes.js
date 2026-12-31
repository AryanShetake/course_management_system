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
    allow("admin"),
    logController.getMyLogs
);
router.get(
    "/:logId",
    auth,
    allow("admin", "admin"),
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
    allow("admin"),
    logController.updateLog
);
router.delete(
    "/:logId",
    auth,
    allow("admin"),
    logController.deleteLog
);
router.post(
    "/add",
    auth,
    allow("admin"),
    logController.createLog
);
module.exports = router;