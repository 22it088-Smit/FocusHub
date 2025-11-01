const express = require('express');
const router = express.Router();
const gamificationController = require('../controllers/gamification.controller');
const { protect } = require('../middleware/auth.middleware');

// All gamification routes require authentication
router.use(protect);

// Get current user's gamification stats
router.get('/', gamificationController.getStats);

// Update progress (add points, xp, badges, achievements, streak)
router.post('/progress', gamificationController.updateProgress);

// Get all possible badges
router.get('/badges', gamificationController.getBadges);

// Get leaderboard (top users)
router.get('/leaderboard', gamificationController.getLeaderboard);

module.exports = router;
