const mongoose = require('mongoose');
const blockSchema = new mongoose.Schema({
  blocker: { type: String, required: true, index: true },
  blocked: { type: String, required: true, index: true },
  createdAt: { type: Date, default: Date.now },
});
blockSchema.index({ blocker: 1, blocked: 1 }, { unique: true });
module.exports = mongoose.model('Block', blockSchema);
