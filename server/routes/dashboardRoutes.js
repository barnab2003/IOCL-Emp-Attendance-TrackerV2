const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middlewares/requireAuth');
const requireAuth = authMiddleware.requireAuth || authMiddleware;

router.use(requireAuth);
router.get('/stats', dashboardController.getDashboardStats);

module.exports = router;