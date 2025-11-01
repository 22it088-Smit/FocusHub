const mongoose = require('mongoose');
const { Schema } = mongoose;

const breakSchema = new Schema({
  startTime: { type: Date, required: true, default: Date.now },
  endTime: { type: Date },
  durationMin: { type: Number, default: 0 },
  presetMinutes: { type: Number, default: null },
  status: { type: String, enum: ['running', 'completed', 'canceled'], default: 'running' }
}, { _id: true });

const focusSessionSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  task: { type: Schema.Types.ObjectId, ref: 'Task', default: null },
  startTime: { type: Date, required: true, default: Date.now },
  endTime: { type: Date },
  durationMin: { type: Number, default: 0 },
  presetMinutes: { type: Number, default: null },
  status: { type: String, enum: ['running', 'completed', 'canceled'], default: 'running' },
  interruptions: { type: Number, default: 0 },
  notes: { type: String, default: '' },
  breaks: { type: [breakSchema], default: [] }
}, { timestamps: true });

module.exports = mongoose.model('FocusSession', focusSessionSchema);