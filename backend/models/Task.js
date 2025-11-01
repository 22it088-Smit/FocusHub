const mongoose = require('mongoose');
const { Schema } = mongoose;

const SubtaskSchema = new Schema({
  title: { type: String, required: true },
  done: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
}, { _id: true });

const TaskSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  status: { type: String, enum: ['todo','inprogress','done','archived'], default: 'todo' },
  priority: { type: String, enum: ['low','medium','high','urgent'], default: 'medium' },
  estimateMin: { type: Number, default: 0 },
  tags: { type: [String], default: [] },
  dueDate: { type: Date, default: null },
  recurring: { type: String, default: null },
  subtasks: { type: [SubtaskSchema], default: [] },
  project: { type: Schema.Types.ObjectId, ref: 'Project', default: null },
  order: { type: Number, default: 0 },
  linkedSessions: [{ type: Schema.Types.ObjectId, ref: 'FocusSession' }],
}, { timestamps: true });

module.exports = mongoose.model('Task', TaskSchema);