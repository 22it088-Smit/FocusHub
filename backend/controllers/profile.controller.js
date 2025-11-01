const User = require('../models/User');
const Gamification = require('../models/Gamification');
const Task = require('../models/Task');
const FocusSession = require('../models/FocusSession');
const Habit = require('../models/Habit');

// GET /api/profile - Get current user's profile (LeetCode-style)
exports.getProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    // Fetch user basic info
    const user = await User.findById(userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Fetch gamification stats
    const gamification = await Gamification.findOne({ user: userId });

    // Calculate user statistics
    const totalTasks = await Task.countDocuments({ user: userId });
    const completedTasks = await Task.countDocuments({ user: userId, status: 'done' });
    const totalFocusSessions = await FocusSession.countDocuments({ user: userId, status: 'completed' });
    const totalFocusHours = await FocusSession.aggregate([
      { $match: { user: userId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$durationMin' } } }
    ]);
    const totalHabits = await Habit.countDocuments({ userId: userId });

    // Calculate completion rate
    const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Compose profile response
    const profile = {
      username: user.username,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      social: user.social,
      joined: user.createdAt,
      level: gamification?.level || 1,
      xp: gamification?.xp || 0,
      nextLevelXp: (gamification?.level || 1) * 300, // Example formula
      streak: gamification?.streak || 0,
      badges: gamification?.badges || [],
      achievements: gamification?.achievements || [],
      points: gamification?.points || 0,
      stats: {
        totalTasks,
        completedTasks,
        taskCompletionRate,
        totalFocusSessions,
        totalFocusHours: totalFocusHours[0]?.total || 0,
        totalHabits
      }
    };
    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/profile - Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const { name, username, bio, avatar, social } = req.body;

    // Check if username is already taken (if changing)
    if (username) {
      const existingUser = await User.findOne({ username, _id: { $ne: userId } });
      if (existingUser) {
        return res.status(400).json({ message: 'Username already taken' });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { 
        ...(name && { name }),
        ...(username && { username }),
        ...(bio !== undefined && { bio }),
        ...(avatar !== undefined && { avatar }),
        ...(social && { social })
      },
      { new: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/profile/activity - Get user's recent activity
exports.getActivity = async (req, res) => {
  try {
    const userId = req.user._id;
    const limit = parseInt(req.query.limit) || 10;

    // Get recent completed tasks
    const recentTasks = await Task.find({ 
      user: userId, 
      status: 'done' 
    })
    .sort({ updatedAt: -1 })
    .limit(limit / 2)
    .select('title updatedAt');

    // Get recent focus sessions
    const recentSessions = await FocusSession.find({ 
      user: userId, 
      status: 'completed' 
    })
    .sort({ endTime: -1 })
    .limit(limit / 2)
    .populate('task', 'title')
    .select('durationMin endTime task');

    // Combine and sort activities
    const activities = [
      ...recentTasks.map(task => ({
        type: 'task_completed',
        title: `Completed task: ${task.title}`,
        timestamp: task.updatedAt,
        data: { taskTitle: task.title }
      })),
      ...recentSessions.map(session => ({
        type: 'focus_session',
        title: `Focused for ${session.durationMin} minutes${session.task ? ` on ${session.task.title}` : ''}`,
        timestamp: session.endTime,
        data: { duration: session.durationMin, taskTitle: session.task?.title }
      }))
    ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
     .slice(0, limit);

    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
