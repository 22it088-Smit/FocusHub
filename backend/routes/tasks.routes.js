const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');

let tasksController = require('../controllers/tasks.controller');
tasksController = (tasksController && tasksController.default) ? tasksController.default : tasksController;

const ensureHandler = (maybeFn, name) => {
  if (typeof maybeFn === 'function') return maybeFn;
  console.error(`tasks.routes: handler "${name}" missing or not a function. Type:`, typeof maybeFn, 'Controller keys:', Object.keys(tasksController || {}));
  return (req, res) => res.status(500).json({ ok: false, message: `Handler "${name}" not available` });
};

// All task routes require authentication
router.get('/', protect, ensureHandler(tasksController.getTasks || tasksController.list, 'getTasks'));
router.post('/', protect, ensureHandler(tasksController.createTask || tasksController.create, 'createTask'));
router.put('/:id', protect, ensureHandler(tasksController.updateTask || tasksController.update, 'updateTask'));
router.delete('/:id', protect, ensureHandler(tasksController.deleteTask || tasksController.remove, 'deleteTask'));
router.post('/:id/session', protect, ensureHandler(tasksController.startTaskSession || tasksController.startSession, 'startTaskSession'));
router.get('/:id/time', protect, ensureHandler(tasksController.getTaskTime || tasksController.time, 'getTaskTime'));

module.exports = router;