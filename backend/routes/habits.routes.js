const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');

let habitsController = require('../controllers/habits.controller');
habitsController = (habitsController && habitsController.default) ? habitsController.default : habitsController;

const ensureHandler = (maybeFn, name) => {
  if (typeof maybeFn === 'function') return maybeFn;
  console.error(`habits.routes: handler "${name}" missing or not a function. Type:`, typeof maybeFn, 'Controller keys:', Object.keys(habitsController || {}));
  return (req, res) => res.status(500).json({ ok: false, message: `Handler "${name}" not available` });
};

// List habits (GET /api/habits)
router.get('/', protect, ensureHandler(habitsController.listHabits || habitsController.list || habitsController.getHabits, 'listHabits'));

// Create new habit (POST /api/habits)
router.post('/', protect, ensureHandler(habitsController.createHabit || habitsController.create, 'createHabit'));

// Get single habit (GET /api/habits/:id)
router.get('/:id', protect, ensureHandler(habitsController.getHabit || habitsController.get, 'getHabit'));

// Update habit (PUT /api/habits/:id)
router.put('/:id', protect, ensureHandler(habitsController.updateHabit || habitsController.update, 'updateHabit'));

// Delete habit (DELETE /api/habits/:id)
router.delete('/:id', protect, ensureHandler(habitsController.deleteHabit || habitsController.remove || habitsController.delete, 'deleteHabit'));

// Toggle date (POST /api/habits/:id/toggle)
router.post('/:id/toggle', protect, ensureHandler(habitsController.toggleDate || habitsController.toggle, 'toggleDate'));

// Get history (GET /api/habits/:id/history)
router.get('/:id/history', protect, ensureHandler(habitsController.getHistory || habitsController.history, 'getHistory'));

module.exports = router;