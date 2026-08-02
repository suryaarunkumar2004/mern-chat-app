const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const Template = require('../models/Template');

router.post('/', verifyToken, async (req, res) => {
  try {
    const { name, content, category, isPublic } = req.body;
    if (!name || !content) {
      return res.status(400).json({ error: 'Name and content required' });
    }

    const template = await Template.create({
      name,
      content,
      category: category || 'custom',
      creator: req.user.username,
      isPublic: isPublic || false,
    });

    res.json({ success: true, template });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create template' });
  }
});

router.get('/', verifyToken, async (req, res) => {
  try {
    const templates = await Template.find({
      $or: [
        { creator: req.user.username },
        { isPublic: true },
      ]
    }).sort({ usageCount: -1, createdAt: -1 });
    res.json(templates);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get templates' });
  }
});

router.post('/:id/use', verifyToken, async (req, res) => {
  try {
    const template = await Template.findByIdAndUpdate(
      req.params.id,
      { $inc: { usageCount: 1 } },
      { new: true }
    );
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    res.json({ success: true, template });
  } catch (err) {
    res.status(500).json({ error: 'Failed to use template' });
  }
});

router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const template = await Template.findOneAndDelete({
      _id: req.params.id,
      creator: req.user.username,
    });
    if (!template) {
      return res.status(404).json({ error: 'Template not found or unauthorized' });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete template' });
  }
});

module.exports = router;
