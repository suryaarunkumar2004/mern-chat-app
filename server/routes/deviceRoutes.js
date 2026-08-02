const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const Device = require('../models/Device');
const User = require('../models/User');
const { v4: uuidv4 } = require('uuid');

router.get('/', verifyToken, async (req, res) => {
  try {
    const devices = await Device.find({ username: req.user.username })
      .sort({ lastActive: -1 });
    res.json(devices);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get devices' });
  }
});

router.post('/register', verifyToken, async (req, res) => {
  try {
    const { deviceName, deviceType, browser, os } = req.body;
    const deviceId = uuidv4();
    const ip = req.ip || req.connection.remoteAddress;

    const existingDevice = await Device.findOne({ 
      username: req.user.username,
      deviceName,
      browser,
      os,
    });

    if (existingDevice) {
      existingDevice.lastActive = new Date();
      existingDevice.ip = ip;
      await existingDevice.save();
      return res.json({ success: true, device: existingDevice, isNew: false });
    }

    const deviceCount = await Device.countDocuments({ username: req.user.username });
    const isFirst = deviceCount === 0;

    const device = await Device.create({
      username: req.user.username,
      deviceId,
      deviceName: deviceName || 'Unknown Device',
      deviceType: deviceType || 'unknown',
      browser: browser || 'Unknown',
      os: os || 'Unknown',
      ip: ip,
      isCurrent: true,
      isTrusted: isFirst,
    });

    if (!isFirst) {
      const user = await User.findOne({ username: req.user.username });
      if (user && user.email) {
        console.log(`🔐 Login alert: New device for ${req.user.username} - ${deviceName}`);
      }
    }

    res.json({ success: true, device, isNew: true, isFirst });
  } catch (err) {
    console.error('Device registration error:', err);
    res.status(500).json({ error: 'Failed to register device' });
  }
});

router.post('/:deviceId/trust', verifyToken, async (req, res) => {
  try {
    const device = await Device.findOneAndUpdate(
      { deviceId: req.params.deviceId, username: req.user.username },
      { isTrusted: true },
      { new: true }
    );
    if (!device) {
      return res.status(404).json({ error: 'Device not found' });
    }
    res.json({ success: true, device });
  } catch (err) {
    res.status(500).json({ error: 'Failed to trust device' });
  }
});

router.post('/:deviceId/untrust', verifyToken, async (req, res) => {
  try {
    const device = await Device.findOneAndUpdate(
      { deviceId: req.params.deviceId, username: req.user.username },
      { isTrusted: false },
      { new: true }
    );
    if (!device) {
      return res.status(404).json({ error: 'Device not found' });
    }
    res.json({ success: true, device });
  } catch (err) {
    res.status(500).json({ error: 'Failed to untrust device' });
  }
});

router.delete('/:deviceId', verifyToken, async (req, res) => {
  try {
    const device = await Device.findOneAndDelete({
      deviceId: req.params.deviceId,
      username: req.user.username,
    });
    if (!device) {
      return res.status(404).json({ error: 'Device not found' });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove device' });
  }
});

router.post('/heartbeat', verifyToken, async (req, res) => {
  try {
    const { deviceId } = req.body;
    await Device.findOneAndUpdate(
      { deviceId, username: req.user.username },
      { lastActive: new Date() }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update device' });
  }
});

module.exports = router;
