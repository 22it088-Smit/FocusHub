const express = require('express');
const router = express.Router();

// Load controller and support both CommonJS and ES module default export shapes
let featuresController = require('../controllers/features.controller');
featuresController = (featuresController && featuresController.default) ? featuresController.default : featuresController;

// Helper that ensures we pass a function to router methods (prevents the "requires a callback function but got an [object Object]" crash)
const ensureHandler = (maybeFn, name) => {
  if (typeof maybeFn === 'function') return maybeFn;
  console.error(`features.routes: handler "${name}" missing or not a function. Type:`, typeof maybeFn, 'Controller keys:', Object.keys(featuresController || {}));
  // fallback handler so app doesn't crash — returns a clear error to the client
  return (req, res) => res.status(500).json({ ok: false, message: `Handler "${name}" not available` });
};

// Only register routes if controller provides them (safe fallback used if missing)
router.get(
  '/',
  ensureHandler(
    featuresController.getFeatures || featuresController.list || featuresController.index,
    'getFeatures'
  )
);

router.get(
  '/:id',
  ensureHandler(
    featuresController.getFeatureById || featuresController.get || featuresController.show,
    'getFeatureById'
  )
);

// Export router
module.exports = router;