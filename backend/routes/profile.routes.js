const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getActivity } = require('../controllers/profile.controller');
const { protect } = require('../middleware/auth.middleware');

// GET /api/profile - Get current user's profile
router.get('/', protect, getProfile);

// PUT /api/profile - Update user profile
router.put('/', protect, updateProfile);

// GET /api/profile/activity - Get user's recent activity
router.get('/activity', protect, getActivity);

module.exports = router;
