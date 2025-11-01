const Habit = require('../models/Habit');

/* Helpers */
const toYMD = (d = new Date()) => {
  const dt = new Date(d);
  return dt.toISOString().slice(0, 10);
};

const computeStreak = (history = []) => {
  const map = new Map(history.map(h => [h.date, h.done]));
  let streak = 0;
  let day = new Date();
  while (true) {
    const key = toYMD(day);
    if (map.get(key)) {
      streak += 1;
      day.setDate(day.getDate() - 1);
    } else break;
  }
  return streak;
};

const completionRateLastNDays = (history = [], n = 30) => {
  const map = new Map(history.map(h => [h.date, h.done]));
  let done = 0;
  for (let i = 0; i < n; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = toYMD(d);
    if (map.get(key)) done++;
  }
  return Math.round((done / n) * 100);
};

/* Controllers */
exports.listHabits = async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
    const enriched = habits.map(h => ({
      ...h,
      streak: computeStreak(h.history || []),
      completion30d: completionRateLastNDays(h.history || [], 30)
    }));
    res.json(enriched);
  } catch (err) {
    console.error('listHabits error', err);
    res.status(500).json({ message: 'Failed to list habits' });
  }
};

exports.createHabit = async (req, res) => {
  try {
    const { title, description, color, tags, targetDays } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });
    const habit = new Habit({
      userId: req.user._id,
      title,
      description: description || '',
      color: color || '#4f46e5',
      tags: Array.isArray(tags) ? tags : [],
      targetDays: Number(targetDays) || 7
    });
    await habit.save();
    const h = habit.toObject();
    h.streak = computeStreak(h.history);
    h.completion30d = completionRateLastNDays(h.history, 30);
    res.status(201).json(h);
  } catch (err) {
    console.error('createHabit error', err);
    res.status(500).json({ message: 'Failed to create habit' });
  }
};

exports.getHabit = async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id }).lean();
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    habit.streak = computeStreak(habit.history);
    habit.completion30d = completionRateLastNDays(habit.history, 30);
    res.json(habit);
  } catch (err) {
    console.error('getHabit error', err);
    res.status(500).json({ message: 'Failed to get habit' });
  }
};

exports.updateHabit = async (req, res) => {
  try {
    const updates = {};
    ['title', 'description', 'color', 'tags', 'targetDays'].forEach(k => {
      if (typeof req.body[k] !== 'undefined') updates[k] = req.body[k];
    });
    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: updates },
      { new: true }
    ).lean();
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    habit.streak = computeStreak(habit.history);
    habit.completion30d = completionRateLastNDays(habit.history, 30);
    res.json(habit);
  } catch (err) {
    console.error('updateHabit error', err);
    res.status(500).json({ message: 'Failed to update habit' });
  }
};

exports.deleteHabit = async (req, res) => {
  try {
    const result = await Habit.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!result) return res.status(404).json({ message: 'Habit not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error('deleteHabit error', err);
    res.status(500).json({ message: 'Failed to delete habit' });
  }
};

/* Toggle done for a date (body: { date: 'YYYY-MM-DD' } ), returns updated habit */
exports.toggleDate = async (req, res) => {
  try {
    const { date } = req.body;
    const day = date ? toYMD(date) : toYMD();
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const idx = habit.history.findIndex(h => h.date === day);
    if (idx >= 0) {
      // toggle
      habit.history[idx].done = !habit.history[idx].done;
    } else {
      habit.history.push({ date: day, done: true });
    }

    // keep history sorted by date ascending
    habit.history.sort((a, b) => (a.date > b.date ? 1 : -1));
    await habit.save();
    const h = habit.toObject();
    h.streak = computeStreak(h.history);
    h.completion30d = completionRateLastNDays(h.history, 30);
    res.json(h);
  } catch (err) {
    console.error('toggleDate error', err);
    res.status(500).json({ message: 'Failed to toggle date' });
  }
};

/* Get history range: ?from=YYYY-MM-DD&to=YYYY-MM-DD */
exports.getHistory = async (req, res) => {
  try {
    const { from, to } = req.query;
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id }).lean();
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    if (!from && !to) return res.json(habit.history || []);
    const fromD = from || '1970-01-01';
    const toD = to || toYMD();
    const filtered = (habit.history || []).filter(h => h.date >= fromD && h.date <= toD);
    res.json(filtered);
  } catch (err) {
    console.error('getHistory error', err);
    res.status(500).json({ message: 'Failed to get history' });
  }
};