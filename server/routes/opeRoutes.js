const express = require('express');
const router = express.Router();
const opeController = require('../controllers/opeController');
const authMiddleware = require('../middlewares/requireAuth');

router.use(authMiddleware.requireAuth || authMiddleware);

router.get('/available', opeController.getAvailableOpe);
router.post('/redeem', opeController.redeemOpe);

module.exports = router;