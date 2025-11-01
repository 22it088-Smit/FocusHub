const mongoose = require('mongoose');

const DistractionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true },
  category: { type: String, enum: ['internal', 'external', 'other'], default: 'other' },
  timestamp: { type: Date, default: Date.now },
  duration: { type: Number, default: 0 }, // in minutes
  resolved: { type: Boolean, default: false },
  notes: { type: String }
});

module.exports = mongoose.model('Distraction', DistractionSchema);
