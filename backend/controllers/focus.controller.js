const FocusSession = require('../models/FocusSession');
const mongoose = require('mongoose');

/**
 * Start a new focus session
 * body: { minutes } optional preset minutes
 */
exports.start = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const presetMinutes = req.body.minutes ? Number(req.body.minutes) : null;

    // if user already has a running session, return it (or optionally cancel previous)
    const existing = await FocusSession.findOne({ user: userId, status: 'running' });
    if (existing) {
      return res.json({ ok: true, session: existing, message: 'Existing running session returned' });
    }

    const session = await FocusSession.create({
      user: userId,
      presetMinutes,
      startTime: new Date(),
      status: 'running'
    });

    res.json({ ok: true, session });
  } catch (err) {
    next(err);
  }
};

/**
 * Stop a running focus session
 * body: { sessionId, forceDurationMin } - forceDurationMin optional (frontend can send actual minutes)
 */
exports.stop = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { sessionId, forceDurationMin, notes } = req.body;
    if (!sessionId) return res.status(400).json({ ok: false, error: 'sessionId required' });

    if (!mongoose.Types.ObjectId.isValid(sessionId)) return res.status(400).json({ ok: false, error: 'Invalid sessionId' });

    const session = await FocusSession.findOne({ _id: sessionId, user: userId });
    if (!session) return res.status(404).json({ ok: false, error: 'Session not found' });
    if (session.status !== 'running') return res.status(400).json({ ok: false, error: 'Session is not running' });

    const endTime = new Date();
    const durationMs = endTime - new Date(session.startTime);
    let durationMin = Math.round(durationMs / 60000);
    if (forceDurationMin && !isNaN(Number(forceDurationMin))) {
      durationMin = Number(forceDurationMin);
    }
    session.endTime = endTime;
    session.durationMin = durationMin >= 0 ? durationMin : 0;
    session.status = 'completed';
    if (typeof notes === 'string') session.notes = notes;

    await session.save();

    res.json({ ok: true, session });
  } catch (err) {
    next(err);
  }
};

/**
 * Reset / cancel a running session
 * body: { sessionId }
 */
exports.reset = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { sessionId } = req.body;
    if (!sessionId) return res.status(400).json({ ok: false, error: 'sessionId required' });

    if (!mongoose.Types.ObjectId.isValid(sessionId)) return res.status(400).json({ ok: false, error: 'Invalid sessionId' });

    const session = await FocusSession.findOne({ _id: sessionId, user: userId });
    if (!session) return res.status(404).json({ ok: false, error: 'Session not found' });
    if (session.status !== 'running') return res.status(400).json({ ok: false, error: 'Only running sessions can be reset' });

    session.status = 'canceled';
    session.endTime = new Date();
    session.durationMin = 0;
    await session.save();

    res.json({ ok: true, session });
  } catch (err) {
    next(err);
  }
};

/**
 * Get sessions for the user
 * query: ?from=YYYY-MM-DD&to=YYYY-MM-DD
 */
exports.getSessions = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const from = req.query.from ? new Date(req.query.from) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const to = req.query.to ? new Date(req.query.to) : new Date();

    const sessions = await FocusSession.find({
      user: userId,
      createdAt: { $gte: from, $lte: to }
    }).sort({ startTime: -1 }).lean();

    res.json({ ok: true, sessions });
  } catch (err) {
    next(err);
  }
};

/**
 * Weekly summary: totals per day for last 7 days
 */
exports.summary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const start = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000); // last 7 days inclusive

    const agg = await FocusSession.aggregate([
      { $match: { user: userId, status: 'completed', startTime: { $gte: start } } },
      {
        $project: {
          day: { $dateToString: { format: "%Y-%m-%d", date: "$startTime" } },
          durationMin: "$durationMin"
        }
      },
      { $group: { _id: "$day", totalMinutes: { $sum: "$durationMin" }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // build daily map for last 7 days
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const row = agg.find(a => a._id === key);
      days.push({ date: key, totalMinutes: row ? row.totalMinutes : 0, sessions: row ? row.count : 0 });
    }

    res.json({ ok: true, week: days });
  } catch (err) {
    next(err);
  }
};

/**
 * Start a break for a running focus session
 * body: { sessionId, minutes }  // minutes optional preset for break
 */
exports.startBreak = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { sessionId, minutes } = req.body;
    if (!sessionId) return res.status(400).json({ ok: false, error: 'sessionId required' });
    if (!mongoose.Types.ObjectId.isValid(sessionId)) return res.status(400).json({ ok: false, error: 'Invalid sessionId' });

    const session = await FocusSession.findOne({ _id: sessionId, user: userId });
    if (!session) return res.status(404).json({ ok: false, error: 'Session not found' });
    if (session.status !== 'running') return res.status(400).json({ ok: false, error: 'Breaks can only be started for running sessions' });

    // prevent multiple running breaks at once
    const runningBreak = session.breaks && session.breaks.find(b => b.status === 'running');
    if (runningBreak) return res.status(400).json({ ok: false, error: 'There is already an active break' });

    const breakEntry = {
      startTime: new Date(),
      presetMinutes: minutes ? Number(minutes) : null,
      status: 'running'
    };

    session.breaks.push(breakEntry);
    await session.save();

    // return the newly pushed break (last element) and session
    const newBreak = session.breaks[session.breaks.length - 1];
    res.json({ ok: true, session, break: newBreak });
  } catch (err) {
    next(err);
  }
};

/**
 * Stop a break
 * body: { sessionId, breakId, forceDurationMin }
 */
exports.stopBreak = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { sessionId, breakId, forceDurationMin } = req.body;
    if (!sessionId || !breakId) return res.status(400).json({ ok: false, error: 'sessionId and breakId required' });
    if (!mongoose.Types.ObjectId.isValid(sessionId) || !mongoose.Types.ObjectId.isValid(breakId)) {
      return res.status(400).json({ ok: false, error: 'Invalid id(s)' });
    }

    const session = await FocusSession.findOne({ _id: sessionId, user: userId });
    if (!session) return res.status(404).json({ ok: false, error: 'Session not found' });

    const bIndex = session.breaks.findIndex(b => String(b._id) === String(breakId));
    if (bIndex === -1) return res.status(404).json({ ok: false, error: 'Break not found' });

    const br = session.breaks[bIndex];
    if (br.status !== 'running') return res.status(400).json({ ok: false, error: 'Break is not running' });

    const endTime = new Date();
    let durationMin = Math.round((endTime - new Date(br.startTime)) / 60000);
    if (forceDurationMin && !isNaN(Number(forceDurationMin))) durationMin = Number(forceDurationMin);

    br.endTime = endTime;
    br.durationMin = durationMin >= 0 ? durationMin : 0;
    br.status = 'completed';

    // update the breaks array and save
    session.breaks[bIndex] = br;
    await session.save();

    res.json({ ok: true, session, break: br });
  } catch (err) {
    next(err);
  }
};