const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const Analytics = require('../models/Analytics');
const Message = require('../models/Message');
const User = require('../models/User');

router.post('/track', verifyToken, async (req, res) => {
  try {
    const { action, room, metadata } = req.body;
    await Analytics.create({
      username: req.user.username,
      action: action || 'unknown',
      room: room || 'General Lounge',
      metadata: metadata || {},
      timestamp: new Date(),
    });
    res.json({ success: true });
  } catch (err) {
    res.json({ success: false });
  }
});

router.get('/stats', verifyToken, async (req, res) => {
  try {
    const username = req.user.username;
    const totalMessages = await Message.countDocuments({ username });
    res.json({ totalMessages, engagementScore: Math.min(totalMessages, 100) });
  } catch (err) {
    res.json({ totalMessages: 0, engagementScore: 0 });
  }
});

router.get('/activity', verifyToken, async (req, res) => {
  try {
    res.json([]);
  } catch (err) {
    res.json([]);
  }
});

router.get('/user/:username?', verifyToken, async (req, res) => {
  try {
    const username = req.params.username || req.user.username;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const messagesByDay = await Message.aggregate([
      {
        $match: {
          username,
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const activeRooms = await Message.aggregate([
      {
        $match: {
          username,
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: '$room',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    const messages = await Message.find({ username })
      .sort({ createdAt: -1 })
      .limit(50);

    let avgResponseTime = 0;
    if (messages.length > 1) {
      let totalTime = 0;
      for (let i = 0; i < messages.length - 1; i++) {
        const timeDiff = messages[i].createdAt - messages[i + 1].createdAt;
        totalTime += timeDiff;
      }
      avgResponseTime = totalTime / (messages.length - 1);
    }

    const activityHours = await Analytics.aggregate([
      {
        $match: {
          username,
          timestamp: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: { $hour: '$timestamp' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const totalMessages = await Message.countDocuments({ username });
    const reactions = await Analytics.countDocuments({
      username,
      action: 'reaction_added'
    });
    const files = await Analytics.countDocuments({
      username,
      action: 'file_upload'
    });

    const engagementScore = Math.min(
      Math.round((totalMessages / 10) + (files * 2) + (reactions / 5)),
      100
    );

    res.json({
      messagesByDay,
      activeRooms,
      avgResponseTime: avgResponseTime / 1000 / 60,
      activityHours,
      engagementScore,
      totalMessages,
      reactions,
      files,
      rank: engagementScore > 80 ? 'Active' : engagementScore > 50 ? 'Engaged' : 'Casual',
    });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ error: 'Failed to get analytics' });
  }
});

router.get('/room/:room', verifyToken, async (req, res) => {
  try {
    const { room } = req.params;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const messages = await Message.find({
      room,
      createdAt: { $gte: thirtyDaysAgo }
    });

    const activeUsers = await Message.distinct('username', { room });
    const messagesByUser = await Message.aggregate([
      {
        $match: {
          room,
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: '$username',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      totalMessages: messages.length,
      activeUsers: activeUsers.length,
      messagesByUser,
      avgMessagesPerUser: messages.length / (activeUsers.length || 1),
    });
  } catch (err) {
    console.error('Room analytics error:', err);
    res.status(500).json({ error: 'Failed to get room analytics' });
  }
});

module.exports = router;
