const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50,
  },
  description: {
    type: String,
    default: '',
    maxlength: 200,
  },
  avatar: {
    type: String,
    default: '',
  },
  creator: {
    type: String,
    required: true,
  },
  admins: [{
    type: String,
  }],
  members: [{
    username: String,
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    role: {
      type: String,
      enum: ['admin', 'moderator', 'member'],
      default: 'member',
    },
  }],
  pendingRequests: [{
    username: String,
    requestedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  inviteLink: {
    type: String,
    unique: true,
    sparse: true,
  },
  inviteLinkExpiry: {
    type: Date,
  },
  isPrivate: {
    type: Boolean,
    default: false,
  },
  approvalRequired: {
    type: Boolean,
    default: false,
  },
  adminOnlyMode: {
    type: Boolean,
    default: false,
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

module.exports = mongoose.model('Group', groupSchema);
