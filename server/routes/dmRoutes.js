const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const Message = require('../models/Message');
const DMRoom = require('../models/DMRoom');

router.get('/list', verifyToken, async (req, res) => {
  try {
    const currentUser = req.user.username;
    
    // Fetch from DMRoom model
    const dmDocs = await DMRoom.find({ participants: currentUser }).sort({ lastActivity: -1 });
    const dmRoomsFromDB = dmDocs.map(d => d.roomName);

    // Fallback: fetch distinct rooms from Message collection containing user
    const messageRooms = await Message.distinct('room', {
      room: { $regex: '^DM:' }
    });
    const messageRoomsForUser = messageRooms.filter(r => r.includes(currentUser));

    const combinedRooms = Array.from(new Set([...dmRoomsFromDB, ...messageRoomsForUser]));
    res.json({ success: true, rooms: combinedRooms });
  } catch (err) {
    res.status(500).json({ error: 'Failed to list DMs' });
  }
});

router.post('/start', verifyToken, async (req, res) => {
  try {
    const { targetUser } = req.body;
    const currentUser = req.user.username;
    if (!targetUser) return res.status(400).json({ error: 'Target user required' });

    const isSelf = targetUser === currentUser;
    const roomName = isSelf 
      ? `DM: ${currentUser} (Saved Messages)` 
      : `DM: ${[currentUser, targetUser].sort().join(' & ')}`;

    const participants = isSelf ? [currentUser] : [currentUser, targetUser];

    let dm = await DMRoom.findOne({ roomName });
    if (!dm) {
      dm = await DMRoom.create({
        roomName,
        participants,
        lastActivity: new Date(),
      });
    } else {
      dm.lastActivity = new Date();
      await dm.save();
    }

    res.json({ success: true, roomName, dm });
  } catch (err) {
    res.status(500).json({ error: 'Failed to start DM' });
  }
});

router.get('/:username', verifyToken, async (req, res) => {
  try {
    const { username } = req.params;
    const currentUser = req.user.username;
    const roomName = `DM: ${[currentUser, username].sort().join(' & ')}`;
    const messages = await Message.find({ room: roomName }).sort({ createdAt: 1 }).limit(100);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get DMs' });
  }
});

router.post('/:username', verifyToken, async (req, res) => {
  try {
    const { username } = req.params;
    const { text } = req.body;
    const currentUser = req.user.username;
    if (!text) return res.status(400).json({ error: 'Message text required' });
    const roomName = `DM: ${[currentUser, username].sort().join(' & ')}`;
    const message = await Message.create({
      username: currentUser,
      text,
      room: roomName,
      reactions: [],
      readBy: [],
      deliveredTo: [],
      isPinned: false,
    });
    const io = req.app.get('io');
    io.to(roomName).emit('receive_message', message);
    io.to(`user-${username}`).emit('dm_notification', { from: currentUser, message });
    res.json({ success: true, message });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send DM' });
  }
});

module.exports = router;
