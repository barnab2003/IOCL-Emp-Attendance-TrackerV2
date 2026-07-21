const express = require('express');
const router = express.Router();
const multer = require('multer');
const rosterController = require('../controllers/rosterController');
const authMiddleware = require('../middlewares/requireAuth');
const requireAuth = authMiddleware.requireAuth || authMiddleware;

// Configure multer for CSV uploads
const upload = multer({ dest: 'uploads/' });

// Protect all roster routes
router.use(requireAuth);

// The 4 synchronized routes
router.get('/', rosterController.getRoster);
router.post('/import', upload.single('file'), rosterController.importRoster);
router.put('/update', rosterController.updateShifts); // <-- This was the line crashing!
router.post('/manual', rosterController.addManualRoster);

module.exports = router;