const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');

// Load controller and support CommonJS / ESM default export shapes
let focusController = require('../controllers/focus.controller');
focusController = (focusController && focusController.default) ? focusController.default : focusController;

// Helper to ensure we pass a function to router methods
const ensureHandler = (maybeFn, name) => {
  if (typeof maybeFn === 'function') return maybeFn;
  console.error(`focus.routes: handler "${name}" missing or not a function. Type:`, typeof maybeFn, 'Controller keys:', Object.keys(focusController || {}));
  return (req, res) => res.status(500).json({ ok: false, message: `Handler "${name}" not available` });
};

// Focus session routes with auth protection
router.post('/start', protect, ensureHandler(focusController.start, 'start'));
router.post('/stop', protect, ensureHandler(focusController.stop, 'stop'));
router.post('/reset', protect, ensureHandler(focusController.reset, 'reset'));
router.get('/sessions', protect, ensureHandler(focusController.getSessions, 'getSessions'));
router.get('/summary', protect, ensureHandler(focusController.summary, 'summary'));

// Break routes
router.post('/break/start', protect, ensureHandler(focusController.startBreak, 'startBreak'));
router.post('/break/stop', protect, ensureHandler(focusController.stopBreak, 'stopBreak'));

// Export router
module.exports = router;