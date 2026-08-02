const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    index: true,
  },
  deviceId: {
    type: String,
    required: true,
    unique: true,
  },
  deviceName: {
    type: String,
    required: true,
  },
  deviceType: {
    type: String,
    enum: ['desktop', 'mobile', 'tablet', 'unknown'],
    default: 'unknown',
  },
  browser: {
    type: String,
    default: 'Unknown',
  },
  os: {
    type: String,
    default: 'Unknown',
  },
  ip: {
    type: String,
  },
  location: {
    type: String,
    default: 'Unknown',
  },
  lastActive: {
    type: Date,
    default: Date.now,
  },
  isCurrent: {
    type: Boolean,
    default: false,
  },
  isTrusted: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Device', deviceSchema);
