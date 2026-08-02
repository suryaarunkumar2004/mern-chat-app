const sendNewMessageNotification = async (email, sender, message, room) => {
  console.log(`[Email Service] New message notification for ${email} from ${sender} in ${room}`);
  return true;
};

const sendMentionNotification = async (email, sender, message, room) => {
  console.log(`[Email Service] Mention notification for ${email} from ${sender} in ${room}`);
  return true;
};

const sendDirectMessageNotification = async (email, sender, message) => {
  console.log(`[Email Service] Direct message notification for ${email} from ${sender}`);
  return true;
};

const sendWelcomeEmail = async (email, username) => {
  console.log(`[Email Service] Welcome email for ${username} (${email})`);
  return true;
};

module.exports = {
  sendNewMessageNotification,
  sendMentionNotification,
  sendDirectMessageNotification,
  sendWelcomeEmail,
};
