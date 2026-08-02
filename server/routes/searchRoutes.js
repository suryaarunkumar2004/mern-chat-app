const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const User = require('../models/User');

router.get('/users', verifyToken, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) {
      return res.json([]);
    }

    const users = await User.find({
      username: { $regex: q, $options: 'i' },
      isActive: true,
    })
    .select('username fullName avatar isOnline lastSeen')
    .limit(20);

    const filtered = users.filter(u => u.username !== req.user.username);

    res.json(filtered);
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Failed to search users' });
  }
});

module.exports = router;
