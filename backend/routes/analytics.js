const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
// const auth = require('../middleware/auth');

router.get('/dashboard', analyticsController.getDashboardStats);
router.get('/trending-hashtags', analyticsController.getTrendingHashtags);
router.get('/user-analytics', analyticsController.getUserAnalytics);
router.get('/time-series', analyticsController.getTimeSeriesData);
router.get('/sentiment-analysis', analyticsController.getSentimentAnalysis);
router.get('/top-posts', analyticsController.getTopPosts);
router.get('/platform-analytics', analyticsController.getPlatformAnalytics);
router.get('/comparison', analyticsController.getComparisonAnalytics);

module.exports = router;
