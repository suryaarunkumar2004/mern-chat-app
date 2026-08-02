const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const AutoMessage = require('../models/AutoMessage');

router.get('/', verifyToken, async (req, res) => {
  try {
    const username = req.user?.username || 'user';
    let messages = await AutoMessage.find({
      $or: [
        { createdBy: username },
        { isGlobal: true }
      ]
    }).sort({ createdAt: -1 });

    if (messages.length === 0) {
      const defaults = [
        { type: 'welcome', trigger: 'user_join', message: '👋 Welcome to NexusChat! Say hi to everyone!', room: 'General Lounge', createdBy: 'System', isGlobal: true, isActive: true, delay: 0 },
        { type: 'away', trigger: 'user_leave', message: "🤖 Looks like a user is away. Messages will be waiting!", room: 'General Lounge', createdBy: 'System', isGlobal: true, isActive: true, delay: 0 },
        { type: 'followup', trigger: 'custom', message: '📅 Daily check-in! What are you working on today?', room: 'Team Announcements', createdBy: 'System', isGlobal: true, isActive: true, delay: 0 },
      ];
      try {
        await AutoMessage.insertMany(defaults);
        messages = await AutoMessage.find({
          $or: [
            { createdBy: username },
            { isGlobal: true }
          ]
        }).sort({ createdAt: -1 });
      } catch (seedErr) {
        console.error('Auto message seed warning:', seedErr.message);
      }
    }

    res.json(messages || []);
  } catch (err) {
    console.error('Get auto messages error:', err);
    res.status(500).json({ error: 'Failed to get auto messages' });
  }
});

router.post('/', verifyToken, async (req, res) => {
  try {
    const { type, trigger, message, room, delay, conditions } = req.body;
    
    if (!type || !trigger || !message || !room) {
      return res.status(400).json({ error: 'Type, trigger, message, and room required' });
    }

    const autoMsg = await AutoMessage.create({
      type,
      trigger,
      message,
      room,
      createdBy: req.user.username,
      delay: delay || 0,
      conditions: conditions || {},
    });

    res.json({ success: true, autoMsg });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create auto message' });
  }
});

router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { message, isActive, delay, conditions } = req.body;
    const autoMsg = await AutoMessage.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user.username },
      { message, isActive, delay, conditions },
      { new: true }
    );
    if (!autoMsg) {
      return res.status(404).json({ error: 'Auto message not found or unauthorized' });
    }
    res.json({ success: true, autoMsg });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update auto message' });
  }
});

router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const autoMsg = await AutoMessage.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user.username,
    });
    if (!autoMsg) {
      return res.status(404).json({ error: 'Auto message not found or unauthorized' });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete auto message' });
  }
});

router.patch('/:id/toggle', verifyToken, async (req, res) => {
  try {
    const autoMsg = await AutoMessage.findOne({
      _id: req.params.id,
      createdBy: req.user.username,
    });
    if (!autoMsg) {
      return res.status(404).json({ error: 'Auto message not found or unauthorized' });
    }
    autoMsg.isActive = !autoMsg.isActive;
    await autoMsg.save();
    res.json({ success: true, autoMsg });
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle auto message' });
  }
});

module.exports = router;
