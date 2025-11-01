const Gamification = require('../models/Gamification');
const User = require('../models/User');

// Get current user's gamification stats
exports.getStats = async (req, res) => {
  try {
    let stats = await Gamification.findOne({ user: req.user._id });
    if (!stats) {
      stats = await Gamification.create({ user: req.user._id });
    }
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update progress (add points/xp, update streak, add badge/achievement)
exports.updateProgress = async (req, res) => {
  try {
    const { points = 0, xp = 0, badge, achievement, streak = 0 } = req.body;
    let stats = await Gamification.findOne({ user: req.user._id });
    if (!stats) {
      stats = await Gamification.create({ user: req.user._id });
    }
    stats.points += points;
    stats.xp += xp;
    if (streak > stats.streak) stats.streak = streak;
    // Level up logic: every 100xp = 1 level
    while (stats.xp >= 100) {
      stats.level += 1;
      stats.xp -= 100;
    }
    if (badge && !stats.badges.includes(badge)) stats.badges.push(badge);
    if (achievement && !stats.achievements.includes(achievement)) stats.achievements.push(achievement);
    stats.lastUpdated = Date.now();
    await stats.save();
    res.json(stats);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get all possible badges (static list)
exports.getBadges = (req, res) => {
  const badges = [
    { id: 'first_focus', name: 'First Focus', desc: 'Complete your first focus session.' },
    { id: 'streak_7', name: '7-Day Streak', desc: 'Focus 7 days in a row.' },
    { id: 'tasks_10', name: 'Task Master', desc: 'Complete 10 tasks.' },
    { id: 'habit_30', name: 'Habit Hero', desc: 'Log habits for 30 days.' },
    { id: 'level_5', name: 'Level 5', desc: 'Reach level 5.' },
    // Add more badges as needed
  ];
  res.json(badges);
};

// Get leaderboard (top users by points)
exports.getLeaderboard = async (req, res) => {
  try {
    const top = await Gamification.find().sort({ points: -1 }).limit(10).populate('user', 'name email');
    res.json(top);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
