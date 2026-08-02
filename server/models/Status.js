const mongoose = require('mongoose');

const statusSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    index: true,
  },
  status: {
    type: String,
    required: true,
    maxlength: 200,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Status', statusSchema);
