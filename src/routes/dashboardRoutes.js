const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authenticateToken } = require('../middleware/authMiddleware');

// Protected dashboard metrics
router.get('/metrics', authenticateToken, dashboardController.getMetrics);

module.exports = router;
