const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
    creator: {
      type: String,
      default: "System",
    },
    members: [{
      username: String,
      joinedAt: {
        type: Date,
        default: Date.now,
      },
    }],
    invitedUsers: [{
      username: String,
      invitedBy: String,
      invitedAt: {
        type: Date,
        default: Date.now,
      },
    }],
    password: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Room", roomSchema);
