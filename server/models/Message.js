const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      index: true,
    },
    text: {
      type: String,
      required: true,
    },
    room: {
      type: String,
      default: "General Lounge",
      index: true,
    },
    reactions: [
      {
        emoji: String,
        username: String,
      },
    ],
    comments: [
      {
        _id: String,
        username: String,
        text: String,
        createdAt: Date,
      }
    ],
    readBy: [
      {
        username: String,
        readAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    deliveredTo: [
      {
        username: String,
        deliveredAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    attachments: [
      {
        url: String,
        fileName: String,
        fileType: String,
        fileSize: Number,
        fileId: String,
      },
    ],
    isPinned: {
      type: Boolean,
      default: false,
    },
    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },
    mentions: [{
      username: String,
      notified: { type: Boolean, default: false },
    }],
    editHistory: [{
      text: String,
      editedAt: Date,
      editedBy: String,
    }],
    editedAt: {
      type: Date,
      default: null,
    },
    scheduledAt: { type: Date, default: null },
    sent: { type: Boolean, default: false },
    isVoice: { type: Boolean, default: false },
    isGif: { type: Boolean, default: false },
    duration: { type: Number, default: 0 },
  },
  { timestamps: true }
);

messageSchema.index({ room: 1, createdAt: -1 });
messageSchema.index({ scheduledAt: 1, sent: 1 });
messageSchema.index({ text: "text" });

module.exports = mongoose.model("Message", messageSchema);
