const mongoose = require('mongoose');

const autoMessageSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['welcome', 'away', 'followup', 'custom'],
    required: true,
  },
  trigger: {
    type: String,
    enum: ['user_join', 'user_leave', 'message_received', 'custom'],
    required: true,
  },
  message: {
    type: String,
    required: true,
    maxlength: 1000,
  },
  room: {
    type: String,
    required: true,
    index: true,
  },
  createdBy: {
    type: String,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  delay: {
    type: Number,
    default: 0,
    min: 0,
    max: 60000,
  },
  conditions: {
    type: Object,
    default: {},
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('AutoMessage', autoMessageSchema);
