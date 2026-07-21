const express = require('express');
const router = express.Router();
const { getApprentices, updateTrainingDetails } = require('../controllers/adminController');
const requireAuth = require('../middlewares/requireAuth');
const requireRole = require('../middlewares/requireRole');

// Protect all admin routes
router.use(requireAuth, requireRole(['admin']));

router.get('/apprentices', getApprentices);
router.put('/apprentices/:empno/training', updateTrainingDetails);

module.exports = router;