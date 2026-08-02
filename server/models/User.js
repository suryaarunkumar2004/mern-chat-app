const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
      minlength: 3,
      maxlength: 30,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
    },
    fullName: {
      type: String,
      trim: true,
      default: '',
    },
    avatar: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      maxlength: 500,
      default: '',
    },
    statusMessage: {
      type: String,
      default: "Hey there! I am using NexusChat.",
    },
    phoneNumber: {
      type: String,
      trim: true,
      default: '',
    },
    country: {
      type: String,
      default: '',
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
    role: {
      type: String,
      enum: ['user', 'moderator', 'admin'],
      default: 'user',
    },
    isBanned: {
      type: Boolean,
      default: false,
    },
    bannedReason: {
      type: String,
      default: null,
    },
    notificationSound: {
      type: String,
      default: 'default.mp3',
    },
    notificationPreview: {
      type: Boolean,
      default: true,
    },
    groupMute: {
      type: Object,
      default: {},
    },
    keywordAlerts: {
      type: [String],
      default: [],
    },
    dndEnabled: {
      type: Boolean,
      default: false,
    },
    dndStart: {
      type: String,
      default: '22:00',
    },
    dndEnd: {
      type: String,
      default: '08:00',
    },
    preferences: {
      theme: {
        type: String,
        enum: ['light', 'dark', 'system'],
        default: 'system',
      },
      notifications: {
        type: Boolean,
        default: true,
      },
      language: {
        type: String,
        default: 'en',
      },
    },
    rememberTokens: [{
      token: String,
      expiresAt: Date,
    }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
