const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const QuickReply = require('../models/QuickReply');

router.get('/', verifyToken, async (req, res) => {
  try {
    let replies = await QuickReply.find({
      $or: [
        { createdBy: req.user.username },
        { isGlobal: true }
      ]
    }).sort({ usageCount: -1, createdAt: -1 });

    if (replies.length === 0) {
      const defaults = [
        { title: 'Greeting', message: 'Hello! 👋 How can I help you today?', shortcut: '/hello', category: 'Greeting', isGlobal: true, createdBy: 'System' },
        { title: 'On My Way', message: "I'm on my way! 🏃 See you shortly.", shortcut: '/omw', category: 'Greeting', isGlobal: true, createdBy: 'System' },
        { title: 'Thank You', message: 'Thanks a lot! 🙏 Really appreciate it.', shortcut: '/thanks', category: 'Custom', isGlobal: true, createdBy: 'System' },
        { title: 'Quick Call', message: 'Can we jump on a quick call? 📞', shortcut: '/call', category: 'Support', isGlobal: true, createdBy: 'System' },
        { title: 'Work in Progress', message: "Got it, I'm working on this right now! 🚀", shortcut: '/wip', category: 'Sales', isGlobal: true, createdBy: 'System' },
        { title: 'Will Check', message: 'Let me check and get back to you shortly. 🔍', shortcut: '/check', category: 'Support', isGlobal: true, createdBy: 'System' },
      ];
      await QuickReply.insertMany(defaults);
      replies = await QuickReply.find({
        $or: [
          { createdBy: req.user.username },
          { isGlobal: true }
        ]
      }).sort({ usageCount: -1, createdAt: -1 });
    }

    res.json(replies);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get quick replies' });
  }
});

router.post('/', verifyToken, async (req, res) => {
  try {
    const { title, message, shortcut, category, isGlobal } = req.body;
    
    if (!title || !message) {
      return res.status(400).json({ error: 'Title and message required' });
    }

    const reply = await QuickReply.create({
      title,
      message,
      shortcut: shortcut || '',
      category: category || 'custom',
      createdBy: req.user.username,
      isGlobal: isGlobal || false,
    });

    res.json({ success: true, reply });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create quick reply' });
  }
});

router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { title, message, shortcut, category } = req.body;
    const reply = await QuickReply.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user.username },
      { title, message, shortcut, category },
      { new: true }
    );
    if (!reply) {
      return res.status(404).json({ error: 'Reply not found or unauthorized' });
    }
    res.json({ success: true, reply });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update quick reply' });
  }
});

router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const reply = await QuickReply.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user.username,
    });
    if (!reply) {
      return res.status(404).json({ error: 'Reply not found or unauthorized' });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete quick reply' });
  }
});

router.post('/:id/use', verifyToken, async (req, res) => {
  try {
    const reply = await QuickReply.findByIdAndUpdate(
      req.params.id,
      { $inc: { usageCount: 1 } },
      { new: true }
    );
    if (!reply) return res.status(404).json({ error: 'Reply not found' });
    res.json({ success: true, reply });
  } catch (err) {
    res.status(500).json({ error: 'Failed to use quick reply' });
  }
});

module.exports = router;
