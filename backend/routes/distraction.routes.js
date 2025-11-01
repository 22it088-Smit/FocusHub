const express = require('express');
const router = express.Router();
const distractionController = require('../controllers/distraction.controller');
const { protect } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(protect);

// Create a new distraction
router.post('/', distractionController.createDistraction);

// Get all distractions for the user
router.get('/', distractionController.getDistractions);

// Get distraction analytics/stats
router.get('/stats', distractionController.getDistractionStats);

// Update a distraction (mark as resolved, add notes, etc.)
router.put('/:id', distractionController.updateDistraction);

// Delete a distraction
router.delete('/:id', distractionController.deleteDistraction);

module.exports = router;
