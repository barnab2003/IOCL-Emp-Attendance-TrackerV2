const express = require('express');
const router = express.Router();
const payrollController = require('../controllers/payrollController');
const authMiddleware = require('../middlewares/requireAuth');
const requireAuth = authMiddleware.requireAuth || authMiddleware;

router.use(requireAuth);

// Map the routes your frontend is looking for to our calculator function
router.get('/my-overtime', payrollController.calculateOPE);
router.get('/all-overtime', payrollController.calculateOPE);
router.get('/calculate', payrollController.calculateOPE); // Kept as a fallback

module.exports = router;