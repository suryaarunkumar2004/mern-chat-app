const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { verifyToken } = require('../middleware/auth');
const Sticker = require('../models/Sticker');

const stickerDir = path.join(__dirname, '..', 'uploads', 'stickers');
if (!fs.existsSync(stickerDir)) {
  fs.mkdirSync(stickerDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, stickerDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `sticker-${Date.now()}-${Math.random().toString(36).substring(7)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: fileFilter,
});

router.post('/', verifyToken, upload.single('sticker'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Sticker image required' });
    }

    const { name, emoji, packName, isPublic } = req.body;
    
    if (!name || !emoji) {
      return res.status(400).json({ error: 'Name and emoji required' });
    }

    const sticker = await Sticker.create({
      name,
      emoji,
      filePath: `/uploads/stickers/${req.file.filename}`,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      packName: packName || 'Default',
      creator: req.user.username,
      isPublic: isPublic !== undefined ? isPublic : true,
    });

    res.json({ success: true, sticker });
  } catch (err) {
    console.error('Sticker creation error:', err);
    res.status(500).json({ error: 'Failed to create sticker' });
  }
});

router.get('/', verifyToken, async (req, res) => {
  try {
    let stickers = await Sticker.find({
      $or: [{ isPublic: true }, { creator: req.user.username }]
    }).sort({ usageCount: -1 });

    if (stickers.length === 0) {
      const defaults = [
        { name: 'Happy', emoji: '😊', packName: 'Smileys', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Love', emoji: '❤️', packName: 'Smileys', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Laugh', emoji: '😂', packName: 'Smileys', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Wink', emoji: '😉', packName: 'Smileys', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Cool', emoji: '😎', packName: 'Smileys', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Cry', emoji: '😢', packName: 'Smileys', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Angry', emoji: '😡', packName: 'Smileys', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Party', emoji: '🎉', packName: 'Celebrations', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Fire', emoji: '🔥', packName: 'Celebrations', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Star', emoji: '⭐', packName: 'Celebrations', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Trophy', emoji: '🏆', packName: 'Celebrations', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Clap', emoji: '👏', packName: 'Celebrations', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Thumbs Up', emoji: '👍', packName: 'Reactions', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Thumbs Down', emoji: '👎', packName: 'Reactions', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Wave', emoji: '👋', packName: 'Reactions', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Think', emoji: '🤔', packName: 'Reactions', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'OK', emoji: '👌', packName: 'Reactions', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Pray', emoji: '🙏', packName: 'Reactions', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Rocket', emoji: '🚀', packName: 'Objects', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Pizza', emoji: '🍕', packName: 'Objects', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Coffee', emoji: '☕', packName: 'Objects', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Music', emoji: '🎵', packName: 'Objects', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Camera', emoji: '📸', packName: 'Objects', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
        { name: 'Gaming', emoji: '🎮', packName: 'Objects', creator: 'System', isPublic: true, filePath: '', fileType: 'emoji' },
      ];
      await Sticker.insertMany(defaults);
      stickers = await Sticker.find({ $or: [{ isPublic: true }, { creator: req.user.username }] }).sort({ usageCount: -1 });
    }

    const stickersWithUrl = stickers.map(s => ({
      ...s.toObject(),
      url: s.fileType === 'emoji' ? null : `http://localhost:5001${s.filePath}`
    }));

    res.json(stickersWithUrl);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get stickers' });
  }
});

router.get('/packs', verifyToken, async (req, res) => {
  try {
    const packs = await Sticker.distinct('packName', {
      $or: [
        { isPublic: true },
        { creator: req.user.username }
      ]
    });
    res.json(packs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get packs' });
  }
});

router.post('/:id/use', verifyToken, async (req, res) => {
  try {
    const sticker = await Sticker.findByIdAndUpdate(
      req.params.id,
      { $inc: { usageCount: 1 } },
      { new: true }
    );
    if (!sticker) return res.status(404).json({ error: 'Sticker not found' });
    res.json({ success: true, sticker });
  } catch (err) {
    res.status(500).json({ error: 'Failed to use sticker' });
  }
});

router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const sticker = await Sticker.findOne({
      _id: req.params.id,
      creator: req.user.username,
    });
    if (!sticker) {
      return res.status(404).json({ error: 'Sticker not found or unauthorized' });
    }
    
    const filePath = path.join(__dirname, '..', sticker.filePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    await sticker.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete sticker' });
  }
});

module.exports = router;
