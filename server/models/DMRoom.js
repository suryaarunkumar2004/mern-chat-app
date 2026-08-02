const mongoose = require('mongoose');

const DMRoomSchema = new mongoose.Schema({
  roomName: { type: String, required: true, unique: true },
  participants: [{ type: String, required: true }],
  lastActivity: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('DMRoom', DMRoomSchema);
