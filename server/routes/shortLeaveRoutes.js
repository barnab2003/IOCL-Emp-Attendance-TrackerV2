const express = require('express');
const router = express.Router();
const shortLeaveController = require('../controllers/shortLeaveController');
const authMiddleware = require('../middlewares/requireAuth');
const requireAuth = authMiddleware.requireAuth || authMiddleware;

router.use(requireAuth);

router.get('/', shortLeaveController.getShortLeaves);
router.put('/status', shortLeaveController.updateShortLeaveStatus);

module.exports = router;