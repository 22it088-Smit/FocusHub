const Distraction = require('../models/Distraction');

// Create a new distraction log
exports.createDistraction = async (req, res) => {
  try {
    const distraction = new Distraction({ ...req.body, user: req.user._id });
    await distraction.save();
    res.status(201).json(distraction);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get all distractions for the logged-in user
exports.getDistractions = async (req, res) => {
  try {
    const distractions = await Distraction.find({ user: req.user._id }).sort({ timestamp: -1 });
    res.json(distractions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete a distraction by ID
exports.deleteDistraction = async (req, res) => {
  try {
    const distraction = await Distraction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!distraction) return res.status(404).json({ error: 'Distraction not found' });
    res.json({ message: 'Distraction deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update a distraction (e.g., mark as resolved, add notes)
exports.updateDistraction = async (req, res) => {
  try {
    const distraction = await Distraction.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!distraction) return res.status(404).json({ error: 'Distraction not found' });
    res.json(distraction);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Analytics: Get distraction stats (count, by category, etc.)
exports.getDistractionStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const total = await Distraction.countDocuments({ user: userId });
    const byCategory = await Distraction.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    const resolved = await Distraction.countDocuments({ user: userId, resolved: true });
    const unresolved = await Distraction.countDocuments({ user: userId, resolved: false });
    res.json({ total, byCategory, resolved, unresolved });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
