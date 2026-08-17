const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/authMiddleware');

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/demo-users', authController.getDemoAccounts);

// Protected routes
router.get('/me', authenticateToken, authController.getMe);

module.exports = router;
