const User = require('../models/User');
const {
  sendNewMessageNotification,
  sendMentionNotification,
  sendDirectMessageNotification,
  sendWelcomeEmail,
} = require('../services/email');

const sendMessageNotification = async (sender, recipient, message, room, type = 'message') => {
  try {
    const user = await User.findOne({ username: recipient });
    
    if (!user || !user.emailPreferences?.notifications) {
      console.log(`🔕 ${recipient} has notifications disabled`);
      return;
    }

    if (user.isOnline) {
      console.log(`🟢 ${recipient} is online - skipping email`);
      return;
    }

    if (type === 'mention') {
      await sendMentionNotification(user.email, sender, message, room);
    } else if (type === 'direct') {
      await sendDirectMessageNotification(user.email, sender, message);
    } else {
      await sendNewMessageNotification(user.email, sender, message, room);
    }
    
    console.log(`📧 Email notification sent to ${recipient} (${user.email})`);
  } catch (err) {
    console.error('❌ Notification error:', err.message);
  }
};

const sendWelcomeNotification = async (username, email) => {
  try {
    await sendWelcomeEmail(email, username);
    console.log(`📧 Welcome email sent to ${username} (${email})`);
  } catch (err) {
    console.error('❌ Welcome email error:', err.message);
  }
};

module.exports = {
  sendMessageNotification,
  sendWelcomeNotification,
};
