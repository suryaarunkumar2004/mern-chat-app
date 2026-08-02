const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const Poll = require('../models/Poll');

router.post('/', verifyToken, async (req, res) => {
  try {
    const { question, options, room, expiresAt, allowMultiple } = req.body;
    
    if (!question || !options || options.length < 2) {
      return res.status(400).json({ error: 'Question and at least 2 options required' });
    }

    const poll = await Poll.create({
      question,
      options: options.map(opt => ({ text: opt, votes: [] })),
      createdBy: req.user.username,
      room,
      expiresAt: expiresAt || null,
      allowMultiple: allowMultiple || false,
    });

    const io = req.app.get('io');
    io.to(room).emit('poll_created', poll);

    res.json({ success: true, poll });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create poll' });
  }
});

router.post('/:id/vote', verifyToken, async (req, res) => {
  try {
    const { optionIndex } = req.body;
    const poll = await Poll.findById(req.params.id);
    
    if (!poll) return res.status(404).json({ error: 'Poll not found' });
    if (!poll.isActive) return res.status(400).json({ error: 'Poll is closed' });
    if (poll.expiresAt && new Date(poll.expiresAt) < new Date()) {
      poll.isActive = false;
      await poll.save();
      return res.status(400).json({ error: 'Poll has expired' });
    }

    const alreadyVoted = poll.options.some(opt => opt.votes.includes(req.user.username));
    
    if (alreadyVoted && !poll.allowMultiple) {
      return res.status(400).json({ error: 'You already voted' });
    }

    if (optionIndex < 0 || optionIndex >= poll.options.length) {
      return res.status(400).json({ error: 'Invalid option' });
    }

    poll.options[optionIndex].votes.push(req.user.username);
    await poll.save();

    const io = req.app.get('io');
    io.to(poll.room).emit('poll_updated', poll);

    res.json({ success: true, poll });
  } catch (err) {
    res.status(500).json({ error: 'Failed to vote' });
  }
});

router.get('/:id', verifyToken, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ error: 'Poll not found' });
    res.json({ success: true, poll });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get poll' });
  }
});

router.get('/room/:room', verifyToken, async (req, res) => {
  try {
    const polls = await Poll.find({ room: req.params.room, isActive: true })
      .sort({ createdAt: -1 })
      .limit(10);
    res.json({ success: true, polls });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get polls' });
  }
});

module.exports = router;
