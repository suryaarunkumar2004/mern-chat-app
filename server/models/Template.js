const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50,
  },
  content: {
    type: String,
    required: true,
    maxlength: 1000,
  },
  category: {
    type: String,
    enum: ['work', 'personal', 'fun', 'custom'],
    default: 'custom',
  },
  creator: {
    type: String,
    required: true,
    index: true,
  },
  isPublic: {
    type: Boolean,
    default: false,
  },
  usageCount: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Template', templateSchema);
