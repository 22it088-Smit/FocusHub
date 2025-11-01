const FocusSession = require('../models/FocusSession');
const Task = require('../models/Task');

/**
 * GET /api/analytics/summary
 * Returns aggregate KPIs for the authenticated user over an optional period.
 * Query: from=YYYY-MM-DD, to=YYYY-MM-DD
 */
const getSummary = async (req, res) => {
  try {
    const userId = req.user._id;
    const { from, to } = req.query;

    const match = { user: userId };
    if (from || to) {
      match.startTime = {};
      if (from) match.startTime.$gte = new Date(from);
      if (to) match.startTime.$lte = new Date(to);
    }

    // Aggregate focus minutes and session count
    const agg = await FocusSession.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalMinutes: { $sum: '$durationMin' },
          sessionsCount: { $sum: 1 },
          avgDuration: { $avg: '$durationMin' },
          interruptions: { $sum: '$interruptions' }
        }
      }
    ]);

    const stats = agg[0] || { totalMinutes: 0, sessionsCount: 0, avgDuration: 0, interruptions: 0 };

    // Tasks completed count in the same range
    const taskMatch = { user: userId, status: 'done' };
    if (from || to) {
      taskMatch.updatedAt = {};
      if (from) taskMatch.updatedAt.$gte = new Date(from);
      if (to) taskMatch.updatedAt.$lte = new Date(to);
    }
    const tasksCompleted = await Task.countDocuments(taskMatch);

    return res.json({ ok: true, data: {
      focusMinutes: stats.totalMinutes || 0,
      sessionsCount: stats.sessionsCount || 0,
      avgSessionMin: Math.round(stats.avgDuration || 0),
      interruptions: stats.interruptions || 0,
      tasksCompleted
    }});
  } catch (err) {
    console.error('analytics.getSummary', err);
    return res.status(500).json({ ok: false, error: 'Server error fetching analytics summary' });
  }
};

/**
 * GET /api/analytics/sessions
 * Returns recent focus sessions for the user with daily aggregation for charts.
 * Query: limit=number (default 50), from,to optional
 */
const getSessions = async (req, res) => {
  try {
    const userId = req.user._id;
    const limit = Math.min(200, parseInt(req.query.limit || '50', 10));
    const { from, to } = req.query;

    const q = { user: userId };
    if (from || to) {
      q.startTime = {};
      if (from) q.startTime.$gte = new Date(from);
      if (to) q.startTime.$lte = new Date(to);
    }

    // Get recent sessions for the list
    const sessions = await FocusSession.find(q)
      .sort({ startTime: -1 })
      .limit(limit)
      .populate('task', 'title')
      .lean();

    // Generate daily aggregation for the last 7 days for chart
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const dailyAgg = await FocusSession.aggregate([
      {
        $match: {
          user: userId,
          startTime: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$startTime' }
          },
          focusMinutes: { $sum: '$durationMin' },
          sessionCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Fill in missing days with 0 values
    const timeSeries = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      const dayData = dailyAgg.find(d => d._id === dateStr);
      
      timeSeries.push({
        date: dateStr,
        focusMinutes: dayData ? dayData.focusMinutes : 0,
        sessionCount: dayData ? dayData.sessionCount : 0
      });
    }

    return res.json({ 
      ok: true, 
      data: { 
        sessions,
        timeSeries 
      } 
    });
  } catch (err) {
    console.error('analytics.getSessions', err);
    return res.status(500).json({ ok: false, error: 'Server error fetching sessions' });
  }
};

module.exports = { getSummary, getSessions };