const express = require('express');
const { uploadScheduleFile } = require('../config/multer');
const scheduleController = require('../controllers/scheduleController');

const router = express.Router();

router.post('/', scheduleController.create);
router.post('/upload', uploadScheduleFile.single('file'), scheduleController.bulkUpload);
router.get('/', scheduleController.listAll);
router.get('/my-today', scheduleController.myToday);
router.get('/my-schedule', scheduleController.mySchedule);
router.put('/:id', scheduleController.update);
router.delete('/:id', scheduleController.remove);

module.exports = router;