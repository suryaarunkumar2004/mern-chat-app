const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const { verifyToken } = require('../middleware/auth');

router.post('/private', verifyToken, async (req, res) => {
  try {
    const { name, description, invitedUsers } = req.body;
    
    const existingRoom = await Room.findOne({ name });
    if (existingRoom) {
      return res.status(409).json({ error: 'Room already exists' });
    }

    const room = await Room.create({
      name,
      description: description || '',
      isPrivate: true,
      creator: req.user.username,
      members: [{ username: req.user.username }],
      invitedUsers: invitedUsers?.map(username => ({
        username,
        invitedBy: req.user.username,
      })) || [],
    });

    res.json({ success: true, room });
  } catch (err) {
    console.error('Create private room error:', err);
    res.status(500).json({ error: 'Failed to create private room' });
  }
});

router.post('/join/:roomName', verifyToken, async (req, res) => {
  try {
    const { roomName } = req.params;
    const room = await Room.findOne({ name: roomName });
    
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    if (room.isPrivate) {
      const isInvited = room.invitedUsers.some(u => u.username === req.user.username);
      const isMember = room.members.some(u => u.username === req.user.username);
      
      if (!isInvited && !isMember) {
        return res.status(403).json({ error: 'You are not invited to this room' });
      }
    }

    if (!room.members.some(u => u.username === req.user.username)) {
      room.members.push({ username: req.user.username });
      await room.save();
    }

    res.json({ success: true, room });
  } catch (err) {
    console.error('Join room error:', err);
    res.status(500).json({ error: 'Failed to join room' });
  }
});

router.get('/all', verifyToken, async (req, res) => {
  try {
    const rooms = await Room.find({
      $or: [
        { isPrivate: false },
        { 'members.username': req.user.username },
      ]
    }).select('name isPrivate description members invitedUsers');
    
    res.json(rooms);
  } catch (err) {
    console.error('Get rooms error:', err);
    res.status(500).json({ error: 'Failed to get rooms' });
  }
});

module.exports = router;
