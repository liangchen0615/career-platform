const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  resumeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume',
    required: true,
  },
  summaryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Summary',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'analyzing', 'completed', 'failed'],
    default: 'pending',
  },
  overallScore: {
    type: Number,
    default: 0,
  },
  abilities: {
    type: Object,
    default: {},
  },
  strengths: {
    type: [String],
    default: [],
  },
  weaknesses: {
    type: [String],
    default: [],
  },
  hiddenAbilities: {
    type: [Object],
    default: [],
  },
  suggestions: {
    deepen: {
      title: { type: String, default: '深耕现有领域' },
      items: { type: [String], default: [] },
    },
    breakthrough: {
      title: { type: String, default: '能力突破' },
      items: { type: [String], default: [] },
    },
    switch: {
      title: { type: String, default: '赛道转换' },
      items: { type: [String], default: [] },
    },
  },
  hotTracks: {
    type: [Object],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Report', reportSchema);
