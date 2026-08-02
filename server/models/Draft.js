const mongoose = require('mongoose');

const draftSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    index: true,
  },
  room: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    default: '',
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Draft', draftSchema);
