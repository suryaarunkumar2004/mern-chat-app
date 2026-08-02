const express = require('express');
const router = express.Router();
const { getLinkPreview } = require('../controllers/previewController');

router.get('/', getLinkPreview);

module.exports = router;
