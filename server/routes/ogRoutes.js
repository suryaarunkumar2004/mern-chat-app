const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const { getOpenGraphPreview } = require('../services/ogPreview');

router.get('/preview', verifyToken, async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) {
      return res.status(400).json({ error: 'URL required' });
    }

    const preview = await getOpenGraphPreview(url);
    if (!preview) {
      return res.status(404).json({ error: 'Failed to fetch preview' });
    }

    res.json({ success: true, preview });
  } catch (err) {
    console.error('OpenGraph error:', err);
    res.status(500).json({ error: 'Failed to get preview' });
  }
});

module.exports = router;
