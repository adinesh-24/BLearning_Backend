const express = require('express');
const router = express.Router();
const trackingController = require('../controllers/trackingController');
const verifyToken = require('../middleware/verifyToken');
const roleMiddleware = require('../middleware/roleMiddleware');

// Track view and time spent (Student)
router.post('/tracking', verifyToken, roleMiddleware('Student'), trackingController.trackView);

// Save Highlights
router.post('/student/highlights', verifyToken, roleMiddleware('Student'), trackingController.saveHighlight);

// Get Aggregated Stats
router.get('/analytics', verifyToken, trackingController.getAnalytics);

module.exports = router;
