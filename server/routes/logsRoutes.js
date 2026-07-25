const express = require('express');
const router = express.Router();
const multer = require('multer');
const authMiddleware = require('../middlewares/requireAuth');
const logsController = require('../controllers/logsController'); // Note the 's'

const requireAuth = authMiddleware.requireAuth || authMiddleware;
const upload = multer({ dest: 'uploads/' }); 

// This single line protects EVERY route below it automatically!
router.use(requireAuth);

// All routes using the correct 'logsController' spelling
router.get('/all-logs', logsController.getLogs);
router.get('/plant-availability', logsController.getPlantAvailability);
router.post('/import', upload.single('file'), logsController.uploadLogs);
router.get('/reported', logsController.getReportedLogs);
router.post('/resolve-report', logsController.resolveReport);

module.exports = router;