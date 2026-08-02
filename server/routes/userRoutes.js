const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { verifyToken } = require("../middleware/auth");
const Block = require("../models/Block");
const Report = require("../models/Report");
const User = require("../models/User");
const Status = require("../models/Status");

const avatarDir = path.join(__dirname, '..', 'uploads', 'avatars');
if (!fs.existsSync(avatarDir)) fs.mkdirSync(avatarDir, { recursive: true });

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, avatarDir),
  filename: (req, file, cb) => cb(null, `avatar-${Date.now()}${path.extname(file.originalname)}`),
});
const avatarUpload = multer({ storage: avatarStorage, limits: { fileSize: 2 * 1024 * 1024 } });

router.post('/avatar', verifyToken, avatarUpload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    const avatarUrl = `http://localhost:5001/uploads/avatars/${req.file.filename}`;
    await User.findOneAndUpdate({ username: req.user.username }, { avatar: avatarUrl });
    res.json({ success: true, avatarUrl });
  } catch (err) {
    res.status(500).json({ error: 'Failed to upload avatar' });
  }
});

router.post('/block/:username', verifyToken, async (req, res) => {
  try {
    const { username } = req.params;
    const block = new Block({
      blocker: req.user.username,
      blocked: username,
    });
    await block.save();
    res.json({ success: true, message: `Blocked ${username}` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to block user' });
  }
});

router.delete('/block/:username', verifyToken, async (req, res) => {
  try {
    const { username } = req.params;
    await Block.findOneAndDelete({
      blocker: req.user.username,
      blocked: username,
    });
    res.json({ success: true, message: `Unblocked ${username}` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to unblock user' });
  }
});

router.post('/report/:username', verifyToken, async (req, res) => {
  try {
    const { reason } = req.body;
    const report = new Report({
      reporter: req.user.username,
      reported: req.params.username,
      reason: reason || 'No reason provided',
    });
    await report.save();
    res.json({ success: true, message: 'User reported' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to report user' });
  }
});

router.put('/profile', verifyToken, async (req, res) => {
  try {
    const { fullName, bio, statusMessage, phoneNumber, country, avatar } = req.body;
    const user = await User.findOneAndUpdate(
      { username: req.user.username },
      { fullName, bio, statusMessage, phoneNumber, country, ...(avatar && { avatar }) },
      { new: true }
    ).select('-password -rememberTokens');

    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

router.get('/profile/:username', verifyToken, async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password -rememberTokens');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isBlocked = await Block.findOne({
      blocker: req.params.username,
      blocked: req.user.username,
    });

    res.json({
      success: true,
      user: {
        username: user.username,
        fullName: user.fullName,
        avatar: user.avatar,
        bio: user.bio,
        statusMessage: user.statusMessage,
        isOnline: user.isOnline,
        lastSeen: isBlocked ? null : user.lastSeen,
        role: user.role,
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get profile' });
  }
});

router.post('/status', verifyToken, async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: 'Status is required' });

    const newStatus = new Status({
      username: req.user.username,
      status: status,
    });
    await newStatus.save();

    res.json({ success: true, status: newStatus });
  } catch (err) {
    res.status(500).json({ error: 'Failed to post status' });
  }
});

router.get('/status/:username', verifyToken, async (req, res) => {
  try {
    const statuses = await Status.find({ username: req.params.username })
      .sort({ createdAt: -1 })
      .limit(10);
    res.json(statuses);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get status' });
  }
});

router.get('/notification-settings', verifyToken, async (req, res) => {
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
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get notification settings' });
  }
});

router.put('/notification-settings', verifyToken, async (req, res) => {
  try {
    const { sound, preview, groupMute, keywords, dndEnabled, dndStart, dndEnd } = req.body;
    await User.findByIdAndUpdate(req.user.id, {
      notificationSound: sound,
      notificationPreview: preview,
      groupMute: groupMute,
      keywordAlerts: keywords,
      dndEnabled: dndEnabled,
      dndStart: dndStart,
      dndEnd: dndEnd,
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update notification settings' });
  }
});

module.exports = router;
