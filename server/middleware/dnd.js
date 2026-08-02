const User = require('../models/User');

const checkDND = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user || !user.dndEnabled) return false;
    
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const [startHour, startMin] = (user.dndStart || '22:00').split(':').map(Number);
    const [endHour, endMin] = (user.dndEnd || '08:00').split(':').map(Number);
    
    const startTime = startHour * 60 + startMin;
    const endTime = endHour * 60 + endMin;
    
    if (startTime <= endTime) {
      return currentTime >= startTime && currentTime <= endTime;
    } else {
      return currentTime >= startTime || currentTime <= endTime;
    }
  } catch (err) {
    return false;
  }
};

module.exports = { checkDND };
