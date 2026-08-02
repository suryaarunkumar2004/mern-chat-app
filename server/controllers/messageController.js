const Message = require("../models/Message");
const Room = require("../models/Room");

const getMessages = async (req, res) => {
  try {
    const { room } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const messages = await Message.find({ room })
      .select("_id username text room reactions comments readBy deliveredTo isPinned replyTo attachments createdAt updatedAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    res.json(messages.reverse());
  } catch (err) {
    console.error('Get messages error:', err);
    res.json([]);
  }
};

const getRooms = async (req, res) => {
  try {
    const dbRooms = await Message.distinct("room", { room: { $not: /^DM:/ } });
    const createdRooms = await Room.find().select("name").lean();
    const allRoomNames = Array.from(
      new Set([...dbRooms, ...createdRooms.map((r) => r.name)])
    ).filter(r => !r?.startsWith("DM:"));
    res.json(allRoomNames);
  } catch (err) {
    console.error('Get rooms error:', err);
    res.json([]);
  }
};

const searchMessages = async (req, res) => {
  try {
    const { q, room } = req.query;
    if (!q) return res.json([]);
    const query = {
      text: { $regex: q, $options: "i" },
    };
    if (room) query.room = room;
    const results = await Message.find(query)
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    res.json(results);
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: "Search failed" });
  }
};

const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    await Message.findByIdAndDelete(id);
    res.json({ success: true, id });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ error: "Failed to delete message" });
  }
};

const clearRoomMessages = async (req, res) => {
  try {
    const { room } = req.params;
    await Message.deleteMany({ room });
    res.json({ success: true, room });
  } catch (err) {
    console.error('Clear error:', err);
    res.status(500).json({ error: "Failed to clear room messages" });
  }
};

module.exports = {
  getMessages,
  getRooms,
  searchMessages,
  deleteMessage,
  clearRoomMessages,
};
