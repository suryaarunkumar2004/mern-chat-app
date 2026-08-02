const rateLimit = require('express-rate-limit');

const createRateLimiter = (windowMs = 15 * 60 * 1000, max = 200) => {
  return rateLimit({
    windowMs,
    max,
    message: {
      error: 'Too many requests, please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

const authLimiter = createRateLimiter(15 * 60 * 1000, 20); // 20 requests per 15 min
const messageLimiter = createRateLimiter(1 * 60 * 1000, 60); // 60 messages per minute
const uploadLimiter = createRateLimiter(5 * 60 * 1000, 10); // 10 uploads per 5 min

module.exports = {
  createRateLimiter,
  authLimiter,
  messageLimiter,
  uploadLimiter,
};
