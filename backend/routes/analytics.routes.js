const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');

let analyticsController = require('../controllers/analytics.controller');
analyticsController = (analyticsController && analyticsController.default) ? analyticsController.default : analyticsController;

const ensureHandler = (maybeFn, name) => {
  if (typeof maybeFn === 'function') return maybeFn;
  console.error(`analytics.routes: handler "${name}" missing or not a function. Type:`, typeof maybeFn, 'Controller keys:', Object.keys(analyticsController || {}));
  return (req, res) => res.status(500).json({ ok: false, message: `Handler "${name}" not available` });
};

// GET summary KPIs
router.get('/summary', protect, ensureHandler(analyticsController.getSummary, 'getSummary'));

// GET recent sessions
router.get('/sessions', protect, ensureHandler(analyticsController.getSessions, 'getSessions'));

module.exports = router;