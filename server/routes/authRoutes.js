const express = require('express');
const router = express.Router();
const { registerUser, loginUser, logoutUser } = require('../controllers/authController');
const requireAuth = require('../middlewares/requireAuth');
const requireRole = require('../middlewares/requireRole');
const { getMe } = require('../controllers/authController');
// Public routes
router.post('/login', loginUser);
router.post('/logout', logoutUser);

// Protected route: Only Admins should be able to register new personnel
// This prevents unauthorized users from creating executive or admin accounts
router.post('/register', requireAuth, requireRole(['admin']), registerUser);
router.get('/me', requireAuth, getMe);
module.exports = router;