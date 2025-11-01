const express = require('express');

// static feature definitions (could come from DB later)
const FEATURES = [
  { id: 'timer', title: 'Focus Timer', short: 'Pomodoro-style coding sprints', detail: 'Start focused sessions, auto-break cycles and session history.', status: 'active' },
  { id: 'tasks', title: 'Task Manager', short: 'Organize coding tasks', detail: 'Create tasks, priorities, link to sessions and track progress.', status: 'active' },
  { id: 'habits', title: 'Habit Builder', short: 'Daily coding streaks', detail: 'Build habits, track streaks and reminders.', status: 'active' },
  { id: 'analytics', title: 'Analytics', short: 'Productivity insights', detail: 'Weekly reports, distraction analysis and charts.', status: 'active' },
  { id: 'distractions', title: 'Distraction Logger', short: 'Capture interruptions', detail: 'Log distractions during sessions and analyze trends.', status: 'active' },
  { id: 'gamification', title: 'Gamification', short: 'Level up your productivity', detail: 'Earn points, badges, and track your progress.', status: 'active' },
];

// GET /api/features
exports.getFeatures = async (req, res, next) => {
  try {
    res.json({ ok: true, features: FEATURES });
  } catch (err) {
    next(err);
  }
};

// GET /api/features/:id
exports.getFeatureById = async (req, res, next) => {
  try {
    const id = req.params.id;
    const feature = FEATURES.find(f => f.id === id);
    if (!feature) return res.status(404).json({ ok: false, message: 'Feature not found' });
    return res.json({ ok: true, feature });
  } catch (err) {
    next(err);
  }
};