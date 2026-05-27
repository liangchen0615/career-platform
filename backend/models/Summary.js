const mongoose = require('mongoose');

const summarySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  timeDistribution: {
    work: { type: Number, default: 40 },
    study: { type: Number, default: 15 },
    hobbies: { type: Number, default: 15 },
    sports: { type: Number, default: 10 },
    social: { type: Number, default: 10 },
    other: { type: Number, default: 10 },
  },
  hobbies: {
    type: [String],
    default: [],
  },
  insignificantSkills: {
    type: [String],
    default: [],
  },
  achievements: {
    type: [String],
    default: [],
  },
  additionalNotes: {
    type: String,
    default: '',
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

module.exports = mongoose.model('Summary', summarySchema);
