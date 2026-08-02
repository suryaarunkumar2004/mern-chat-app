const mongoose = require('mongoose');

const quickReplySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50,
  },
  message: {
    type: String,
    required: true,
    maxlength: 1000,
  },
  shortcut: {
    type: String,
    trim: true,
    maxlength: 10,
  },
  category: {
    type: String,
    enum: ['greeting', 'support', 'sales', 'custom', 'auto'],
    default: 'custom',
  },
  createdBy: {
    type: String,
    required: true,
    index: true,
  },
  usageCount: {
    type: Number,
    default: 0,
  },
  isGlobal: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('QuickReply', quickReplySchema);
