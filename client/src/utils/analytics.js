import axios from 'axios';

export const trackAction = async (action, metadata = {}) => {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) return;
    
    const room = localStorage.getItem('currentRoom') || 'General Lounge';
    const sessionId = localStorage.getItem('sessionId') || generateSessionId();
    
    await axios.post(
      '/api/analytics/track',
      {
        room,
        action,
        metadata: {
          ...metadata,
          sessionId,
          timestamp: new Date().toISOString(),
        }
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    ).catch(() => {});
  } catch (err) {
  }
};

const generateSessionId = () => {
  const sessionId = 'session-' + Date.now() + '-' + Math.random().toString(36).substring(7);
  localStorage.setItem('sessionId', sessionId);
  return sessionId;
};

export const trackPageView = () => {
  trackAction('page_view', {
    page: window.location.pathname,
    referrer: document.referrer,
  });
};

export const trackMessageSent = (room, textLength, hasAttachment = false) => {
  trackAction('message_sent', {
    room,
    textLength,
    hasAttachment,
  });
};

export const trackReaction = (room, emoji, action = 'added') => {
  trackAction(action === 'added' ? 'reaction_added' : 'reaction_removed', {
    room,
    emoji,
  });
};

export const trackFileUpload = (room, fileName, fileSize, fileType) => {
  trackAction('file_upload', {
    room,
    fileName,
    fileSize,
    fileType,
  });
};

export const trackRoomJoin = (room) => {
  trackAction('room_joined', { room });
};

export const trackRoomLeave = (room) => {
  trackAction('room_left', { room });
};

export const trackStickerUsed = (room, stickerName, stickerPack) => {
  trackAction('sticker_used', {
    room,
    stickerName,
    stickerPack,
  });
};

export const trackPollVote = (room, pollId, optionIndex) => {
  trackAction('poll_voted', {
    room,
    pollId,
    optionIndex,
  });
};

export const trackMessageEdit = (room, messageId) => {
  trackAction('message_edited', {
    room,
    messageId,
  });
};

export const trackMessageDelete = (room, messageId) => {
  trackAction('message_deleted', {
    room,
    messageId,
  });
};

export const trackTemplateUse = (room, templateId, templateName) => {
  trackAction('template_used', {
    room,
    templateId,
    templateName,
  });
};

export const getUserStats = async () => {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) return null;
    
    const response = await axios.get('/api/analytics/stats', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (err) {
    return null;
  }
};

export const getUserActivity = async () => {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) return [];
    
    const response = await axios.get('/api/analytics/activity', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (err) {
    return [];
  }
};

export const initAnalytics = () => {
  trackPageView();
  
  trackAction('session_start', {
    sessionId: localStorage.getItem('sessionId'),
  });
};
