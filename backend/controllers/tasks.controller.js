const Task = require('../models/Task');
const FocusSession = require('../models/FocusSession');
const mongoose = require('mongoose');

/**
 * Create task
 * body: { title, description, priority, estimateMin, tags, dueDate, project }
 */
exports.create = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const payload = Object.assign({}, req.body, { user: userId });
    const task = await Task.create(payload);
    res.json({ ok: true, task });
  } catch (err) {
    next(err);
  }
};

/**
 * List tasks with optional filters:
 * query: ?status=&tag=&search=&project=&limit=&skip=&sort=
 */
exports.list = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { status, tag, search, project, limit = 50, skip = 0, sort = '-updatedAt' } = req.query;
    const q = { user: userId };

    if (status) q.status = status;
    if (tag) q.tags = tag;
    if (project) q.project = project;
    if (search) q.title = { $regex: search, $options: 'i' };

    const tasks = await Task.find(q)
      .sort(sort)
      .skip(Number(skip))
      .limit(Math.min(200, Number(limit)))
      .lean();

    res.json({ ok: true, tasks });
  } catch (err) {
    next(err);
  }
};

/**
 * Get task by id (include linked sessions summary)
 */
exports.get = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ ok: false, error: 'Invalid id' });

    const task = await Task.findOne({ _id: id, user: userId })
      .populate({ path: 'linkedSessions', options: { sort: { startTime: -1 }, limit: 50 } })
      .lean();

    if (!task) return res.status(404).json({ ok: false, error: 'Not found' });
    res.json({ ok: true, task });
  } catch (err) {
    next(err);
  }
};

/**
 * Update task
 */
exports.update = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ ok: false, error: 'Invalid id' });

    const allowed = ['title','description','status','priority','estimateMin','tags','dueDate','recurring','subtasks','project','order'];
    const body = {};
    for (const k of allowed) if (k in req.body) body[k] = req.body[k];

    const task = await Task.findOneAndUpdate({ _id: id, user: userId }, { $set: body }, { new: true }).lean();
    if (!task) return res.status(404).json({ ok: false, error: 'Not found' });
    res.json({ ok: true, task });
  } catch (err) {
    next(err);
  }
};

/**
 * Soft delete / archive task
 */
exports.remove = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ ok: false, error: 'Invalid id' });

    const task = await Task.findOneAndUpdate({ _id: id, user: userId }, { $set: { status: 'archived' } }, { new: true }).lean();
    if (!task) return res.status(404).json({ ok: false, error: 'Not found' });
    res.json({ ok: true, task });
  } catch (err) {
    next(err);
  }
};

/**
 * Reorder tasks (body: [{ _id, order }, ...])
 */
exports.reorder = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const list = Array.isArray(req.body) ? req.body : [];
    const bulk = Task.collection.initializeUnorderedBulkOp();
    for (const it of list) {
      if (!it._id || !mongoose.Types.ObjectId.isValid(it._id)) continue;
      bulk.find({ _id: mongoose.Types.ObjectId(it._id), user: userId }).updateOne({ $set: { order: Number(it.order || 0) } });
    }
    if (bulk.length) await bulk.execute();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

/**
 * Start a focus session for a task (wrapper)
 * POST /api/tasks/:id/start  body: { minutes }
 */
exports.startSession = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const taskId = req.params.id;
    const minutes = req.body.minutes ? Number(req.body.minutes) : null;

    if (!mongoose.Types.ObjectId.isValid(taskId)) return res.status(400).json({ ok: false, error: 'Invalid task id' });
    const task = await Task.findOne({ _id: taskId, user: userId });
    if (!task) return res.status(404).json({ ok: false, error: 'Task not found' });

    // Prevent duplicate running session for user (optional behavior)
    const existing = await FocusSession.findOne({ user: userId, status: 'running' });
    if (existing) {
      return res.status(400).json({ ok: false, error: 'You already have a running session' });
    }

    const session = await FocusSession.create({
      user: userId,
      task: task._id,
      presetMinutes: minutes,
      startTime: new Date(),
      status: 'running'
    });

    // link to task
    task.linkedSessions = task.linkedSessions || [];
    task.linkedSessions.push(session._id);
    await task.save();

    res.json({ ok: true, session, task });
  } catch (err) {
    next(err);
  }
};

/**
 * Get aggregated time for a task
 * GET /api/tasks/:id/time
 */
exports.time = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const taskId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(taskId)) return res.status(400).json({ ok: false, error: 'Invalid task id' });

    // Fix: Use new to create ObjectId instances
    const agg = await FocusSession.aggregate([
      { 
        $match: { 
          user: new mongoose.Types.ObjectId(String(userId)), 
          task: new mongoose.Types.ObjectId(String(taskId)), 
          status: 'completed' 
        } 
      },
      { $group: { _id: null, totalMinutes: { $sum: '$durationMin' }, sessions: { $sum: 1 } } }
    ]);

    const row = agg[0] || { totalMinutes: 0, sessions: 0 };
    res.json({ ok: true, totalMinutes: row.totalMinutes, sessions: row.sessions });
  } catch (err) {
    next(err);
  }
};