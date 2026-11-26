const mongoose = require('mongoose');
const { CATEGORIES, STATUSES, DEPARTMENTS } = require('../config/constants');

// One entry in the issue's timeline
const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    note: { type: String, trim: true, maxlength: 300 },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 100 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
    category: { type: String, required: true, enum: CATEGORIES },
    location: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    status: { type: String, enum: STATUSES, default: 'Open' },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Students who confirmed "I'm facing this too" instead of filing a duplicate
    confirmedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    assignedTo: { type: String, enum: [...DEPARTMENTS, null], default: null },
    history: [historySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Issue', issueSchema);
