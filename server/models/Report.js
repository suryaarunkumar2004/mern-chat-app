const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reporter: { type: String, required: true, index: true },
  reported: { type: String, required: true, index: true },
  reason: { type: String, default: 'No reason provided' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Report', reportSchema);
