const mongoose = require('mongoose');

const stickerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  emoji: {
    type: String,
    required: true,
  },
  filePath: {
    type: String,
    default: 'emoji',
  },
  fileType: {
    type: String,
    default: 'image/png',
  },
  fileSize: {
    type: Number,
    default: 0,
  },
  packName: {
    type: String,
    default: 'Default',
  },
  creator: {
    type: String,
    required: true,
    index: true,
  },
  isPublic: {
    type: Boolean,
    default: true,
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

module.exports = mongoose.model('Sticker', stickerSchema);
