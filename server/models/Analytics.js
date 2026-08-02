const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    index: true,
  },
  room: {
    type: String,
    required: true,
    index: true,
  },
  action: {
    type: String,
    enum: [
      'message_sent', 
      'message_received', 
      'reaction_added',
      'reaction_removed',
      'file_upload',
      'file_download',
      'sticker_used',
      'poll_voted',
      'announcement_read',
      'room_joined',
      'room_left',
      'message_edited',
      'message_deleted',
      'reply_sent',
      'forward_sent',
    ],
    required: true,
    index: true,
  },
  metadata: {
    type: Object,
    default: {},
  },
  sessionId: {
    type: String,
    default: null,
  },
  ip: {
    type: String,
    default: null,
  },
  userAgent: {
    type: String,
    default: null,
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

analyticsSchema.index({ username: 1, timestamp: -1 });
analyticsSchema.index({ room: 1, action: 1, timestamp: -1 });
analyticsSchema.index({ action: 1, timestamp: -1 });

module.exports = mongoose.model('Analytics', analyticsSchema);
