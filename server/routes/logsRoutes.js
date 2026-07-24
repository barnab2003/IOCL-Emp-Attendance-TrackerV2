const express = require('express');
const router = express.Router();
const multer = require('multer');
const logsController = require('../controllers/logsController');
const authMiddleware = require('../middlewares/requireAuth');
const requireAuth = authMiddleware.requireAuth || authMiddleware;

const upload = multer({ dest: 'uploads/' }); 

router.use(requireAuth);

// Both functions must exist in the controller for this not to crash!
router.get('/all-logs', logsController.getLogs);
router.post('/import', upload.single('file'), logsController.uploadLogs);
// Add these below your existing routes:
router.get('/reported', logsController.getReportedLogs);
router.post('/resolve-report', logsController.resolveReport);
module.exports = router;