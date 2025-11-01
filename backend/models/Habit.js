const mongoose = require('mongoose');

const HistorySchema = new mongoose.Schema(
  {
    date: { type: String, required: true }, // YYYY-MM-DD
    done: { type: Boolean, default: false }
  },
  { _id: false }
);

const HabitSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  color: { type: String, default: '#4f46e5' },
  tags: { type: [String], default: [] },
  targetDays: { type: Number, default: 7 }, // target times per week or general target
  createdAt: { type: Date, default: Date.now },
  history: { type: [HistorySchema], default: [] }
});

module.exports = mongoose.model('Habit', HabitSchema);