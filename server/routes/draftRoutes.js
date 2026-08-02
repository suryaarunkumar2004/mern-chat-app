const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const Draft = require('../models/Draft');

router.post('/', verifyToken, async (req, res) => {
  try {
    const { room, content } = req.body;
    const draft = await Draft.findOneAndUpdate(
      { username: req.user.username, room },
      { content, updatedAt: new Date() },
      { upsert: true, new: true }
    );
    res.json({ success: true, draft });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save draft' });
  }
});

router.get('/:room', verifyToken, async (req, res) => {
  try {
    const draft = await Draft.findOne({
      username: req.user.username,
      room: req.params.room,
    });
    res.json({ success: true, draft });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get draft' });
  }
});

router.delete('/:room', verifyToken, async (req, res) => {
  try {
    await Draft.findOneAndDelete({
      username: req.user.username,
      room: req.params.room,
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete draft' });
  }
});

module.exports = router;
