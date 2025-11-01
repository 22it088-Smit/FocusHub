const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');

let authController = require('../controllers/auth.controller');
authController = (authController && authController.default) ? authController.default : authController;

const ensureHandler = (maybeFn, name) => {
  if (typeof maybeFn === 'function') return maybeFn;
  console.error(`auth.routes: handler "${name}" missing or not a function. Type:`, typeof maybeFn, 'Controller keys:', Object.keys(authController || {}));
  return (req, res) => res.status(500).json({ ok: false, message: `Handler "${name}" not available` });
};

router.post('/login', ensureHandler(authController.login, 'login'));
router.post('/signup', ensureHandler(authController.signup, 'signup'));
router.post('/logout', ensureHandler(authController.logout || ((req, res) => res.json({ ok: true })), 'logout'));
router.get('/me', protect, ensureHandler(authController.me, 'me'));
router.post('/forgot', ensureHandler(authController.forgotPassword, 'forgotPassword'));
router.post('/reset', ensureHandler(authController.resetPassword, 'resetPassword'));
// Aliases for older frontend endpoints
router.post('/forgot-password', ensureHandler(authController.forgotPassword, 'forgotPassword'));
router.post('/verify-otp', ensureHandler(authController.verifyOtp || authController.verifyOtp || authController.verifyOtp, 'verifyOtp'));
router.post('/reset-password', ensureHandler(authController.resetPassword, 'resetPassword'));

// Export router
module.exports = router;