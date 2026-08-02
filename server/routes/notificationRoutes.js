const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const User = require('../models/User');

router.get('/settings', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const settings = {
      sound: user.notificationSound || 'default.mp3',
      preview: user.notificationPreview !== false,
      groupMute: user.groupMute || {},
      keywords: user.keywordAlerts || [],
      dndEnabled: user.dndEnabled || false,
      dndStart: user.dndStart || '22:00',
      dndEnd: user.dndEnd || '08:00',
    };
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get notification settings' });
  }
});

router.put('/settings', verifyToken, async (req, res) => {
  try {
    const { sound, preview, groupMute, keywords, dndEnabled, dndStart, dndEnd } = req.body;
    
    await User.findByIdAndUpdate(req.user.id, {
      notificationSound: sound || 'default.mp3',
      notificationPreview: preview !== undefined ? preview : true,
      groupMute: groupMute || {},
      keywordAlerts: keywords || [],
      dndEnabled: dndEnabled || false,
      dndStart: dndStart || '22:00',
      dndEnd: dndEnd || '08:00',
    });
    
    res.json({ success: true, message: 'Settings updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

router.post('/keywords', verifyToken, async (req, res) => {
  try {
    const { keyword } = req.body;
    if (!keyword) return res.status(400).json({ error: 'Keyword required' });
    
    const user = await User.findById(req.user.id);
    if (!user.keywordAlerts) user.keywordAlerts = [];
    if (!user.keywordAlerts.includes(keyword)) {
      user.keywordAlerts.push(keyword);
      await user.save();
    }
    res.json({ success: true, keywords: user.keywordAlerts });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add keyword' });
  }
});

router.delete('/keywords/:keyword', verifyToken, async (req, res) => {
  try {
    const { keyword } = req.params;
    const user = await User.findById(req.user.id);
    user.keywordAlerts = (user.keywordAlerts || []).filter(k => k !== keyword);
    await user.save();
    res.json({ success: true, keywords: user.keywordAlerts });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove keyword' });
  }
});

module.exports = router;
router.put('/settings', verifyToken, async (req, res) => {
  try {
    const { sound, preview, groupMute, keywords, dndEnabled, dndStart, dndEnd } = req.body;
    
    await User.findByIdAndUpdate(req.user.id, {
      notificationSound: sound || 'default.mp3',
      notificationPreview: preview !== undefined ? preview : true,
      groupMute: groupMute || {},
      keywordAlerts: keywords || [],
      dndEnabled: dndEnabled || false,
      dndStart: dndStart || '22:00',
      dndEnd: dndEnd || '08:00',
    });
    
    res.json({ success: true, message: 'Settings updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
});
