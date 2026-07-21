const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const authMiddleware = require('../middlewares/requireAuth');
const requireAuth = authMiddleware.requireAuth || authMiddleware;

router.use(requireAuth);

router.post('/apply', leaveController.applyLeave);
router.get('/', leaveController.getLeaves);
router.put('/status', leaveController.updateLeaveStatus);

module.exports = router;