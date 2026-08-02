const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user._id, username: user.username, email: user.email, role: user.role || 'user' },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  return { accessToken };
};

router.post('/register', async (req, res) => {
  try {
    const { username, email, password, fullName } = req.body;

    const cleanUsername = username?.trim();
    const cleanEmail = email?.trim()?.toLowerCase();

    if (!cleanUsername || !cleanEmail || !password) {
      return res.status(400).json({ error: 'Username, Email, and Password are required.' });
    }

    const existing = await User.findOne({
      $or: [
        { email: cleanEmail },
        { username: new RegExp(`^${cleanUsername}$`, 'i') }
      ]
    });

    if (existing) {
      return res.status(409).json({ error: 'An account with that Email or Username already exists.' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: cleanUsername,
      email: cleanEmail,
      password: hashed,
      fullName: fullName?.trim() || cleanUsername,
      isVerified: true,
      role: 'user',
    });

    const { accessToken } = generateTokens(user);

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      accessToken,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        avatar: user.avatar || '',
        role: user.role || 'user',
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed due to server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, username, password } = req.body;
    const loginIdentifier = (email || username || '').trim();

    if (!loginIdentifier || !password) {
      return res.status(400).json({ error: 'Email/Username and password are required' });
    }

    const user = await User.findOne({
      $or: [
        { email: loginIdentifier.toLowerCase() },
        { username: new RegExp(`^${loginIdentifier}$`, 'i') }
      ]
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials. Account not found.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid password. Check your credentials.' });
    }

    const { accessToken } = generateTokens(user);

    user.isOnline = true;
    user.lastSeen = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'Login successful!',
      accessToken,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName || user.username,
        avatar: user.avatar || '',
        role: user.role || 'user',
        statusMessage: user.statusMessage || '',
        isOnline: user.isOnline,
        lastSeen: user.lastSeen,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed due to server error' });
  }
});

router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get user' });
  }
});

router.post('/logout', verifyToken, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.id, {
      isOnline: false,
      lastSeen: new Date()
    });
    res.json({ success: true, message: 'Logged out' });
  } catch (err) {
    res.status(500).json({ error: 'Logout failed' });
  }
});

module.exports = router;
