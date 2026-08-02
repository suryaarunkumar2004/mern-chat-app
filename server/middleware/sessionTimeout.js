const sessionTimeout = (req, res, next) => {
  const timeout = parseInt(process.env.SESSION_TIMEOUT) || 30 * 60 * 1000; // 30 minutes default
  
  if (req.session && req.session.lastActivity) {
    const now = Date.now();
    const elapsed = now - req.session.lastActivity;
    
    if (elapsed > timeout) {
      req.session.destroy();
      return res.status(401).json({ error: 'Session expired. Please login again.' });
    }
  }
  
  if (req.session) {
    req.session.lastActivity = Date.now();
  }
  
  next();
};

module.exports = { sessionTimeout };
