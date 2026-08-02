const express = require("express");
const router = express.Router();
const {
  getMessages,
  getRooms,
  searchMessages,
  deleteMessage,
  clearRoomMessages,
} = require("../controllers/messageController");

router.get("/rooms/all", getRooms);
router.get("/search", searchMessages);
router.get("/:room", getMessages);
router.delete("/:id", deleteMessage);
router.delete("/room/:room", clearRoomMessages);

module.exports = router;
