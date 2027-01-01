const express = require('express');
const router = express.Router();
const scheduleController = require('../controller/scheduleController');
const { auth, allow } = require('../middlewares/authMiddleware');

router.use(auth);

// Weekly schedule routes (kept above /:scheduleId)
router.post('/weekly/add', allow('admin'), scheduleController.createWeeklySchedule);
router.get('/weekly/all', allow('admin'), scheduleController.getAllWeeklySchedules);
router.get('/weekly/:weeklyScheduleId', allow('admin'), scheduleController.getWeeklyScheduleById);
router.put('/weekly/:weeklyScheduleId', allow('admin'), scheduleController.updateWeeklySchedule);
router.delete('/weekly/:weeklyScheduleId', allow('admin'), scheduleController.deleteWeeklySchedule);

// Daily schedule routes
router.post('/add', allow('admin'), scheduleController.createDailySchedule);
router.get('/all', allow('admin'), scheduleController.getAllSchedules);
router.get('/my', allow('staff'), scheduleController.getMySchedules);
router.get('/:scheduleId', allow('admin', 'staff'), scheduleController.getScheduleById);
router.put('/:scheduleId', allow('admin'), scheduleController.updateDailySchedule);
router.delete('/:scheduleId', allow('admin'), scheduleController.deleteDailySchedule);

module.exports = router;
