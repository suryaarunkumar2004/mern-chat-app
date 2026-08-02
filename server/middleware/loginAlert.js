const Device = require('../models/Device');
const User = require('../models/User');

const checkLoginAlert = async (req, res, next) => {
  try {
    const username = req.user?.username;
    if (!username) return next();

    const ip = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'] || 'Unknown';

    const devices = await Device.find({ username });
    const deviceExists = devices.some(d => 
      d.ip === ip || d.browser === userAgent
    );

    if (devices.length > 0 && !deviceExists) {
      const user = await User.findOne({ username });
      if (user && user.email) {
        console.log(`🔐 New login from unknown device: ${username} (${ip})`);
      }
    }

    next();
  } catch (err) {
    console.error('Login alert error:', err);
    next();
  }
};

module.exports = { checkLoginAlert };
