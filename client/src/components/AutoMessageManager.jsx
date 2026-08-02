import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AutoMessageManager({ onClose }) {
  const [messages, setMessages] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newMessage, setNewMessage] = useState({
    type: 'welcome',
    trigger: 'user_join',
    message: '',
    room: 'General Lounge',
    delay: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.get('http://localhost:5001/api/auto-messages', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(response.data);
    } catch (err) {
      console.error('Failed to fetch auto messages:', err);
    } finally {
      setLoading(false);
    }
  };

  const createMessage = async () => {
    if (!newMessage.message || !newMessage.room) {
      alert('Message and room required');
      return;
    }
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.post('http://localhost:5001/api/auto-messages', newMessage, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages([response.data.autoMsg, ...messages]);
      setShowCreate(false);
      setNewMessage({ type: 'welcome', trigger: 'user_join', message: '', room: 'General Lounge', delay: 0 });
    } catch (err) {
      alert('Failed to create auto message');
    }
  };

  const toggleActive = async (id) => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.patch(`http://localhost:5001/api/auto-messages/${id}/toggle`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(messages.map(m => m._id === id ? response.data.autoMsg : m));
    } catch (err) {
      alert('Failed to toggle auto message');
    }
  };

  const deleteMessage = async (id) => {
    if (!confirm('Delete this auto message?')) return;
    try {
      const token = localStorage.getItem('accessToken');
      await axios.delete(`http://localhost:5001/api/auto-messages/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(messages.filter(m => m._id !== id));
    } catch (err) {
      alert('Failed to delete auto message');
    }
  };

  const getTypeIcon = (type) => {
    const icons = {
      welcome: '👋',
      away: '🌙',
      followup: '📨',
      custom: '📝'
    };
    return icons[type] || '📝';
  };

  const getTriggerLabel = (trigger) => {
    const labels = {
      user_join: 'User Joins',
      user_leave: 'User Leaves',
      message_received: 'Message Received',
      custom: 'Custom'
    };
    return labels[trigger] || trigger;
  };

  return (
    <div className="auto-message-overlay" onClick={onClose}>
      <div className="auto-message-modal" onClick={(e) => e.stopPropagation()}>
        <div className="auto-message-header">
          <h3>🤖 Automated Messages</h3>
          <div>
            <button className="auto-message-create-btn" onClick={() => setShowCreate(!showCreate)}>
              {showCreate ? '✕' : '+ New'}
            </button>
            <button className="auto-message-close" onClick={onClose}>×</button>
          </div>
        </div>

        {showCreate && (
          <div className="auto-message-form">
            <div className="auto-message-form-row">
              <select
                value={newMessage.type}
                onChange={(e) => setNewMessage({ ...newMessage, type: e.target.value })}
              >
                <option value="welcome">Welcome</option>
                <option value="away">Away</option>
                <option value="followup">Follow-up</option>
                <option value="custom">Custom</option>
              </select>
              <select
                value={newMessage.trigger}
                onChange={(e) => setNewMessage({ ...newMessage, trigger: e.target.value })}
              >
                <option value="user_join">User Joins</option>
                <option value="user_leave">User Leaves</option>
                <option value="message_received">Message Received</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Room name..."
              value={newMessage.room}
              onChange={(e) => setNewMessage({ ...newMessage, room: e.target.value })}
            />
            <textarea
              placeholder="Auto message..."
              value={newMessage.message}
              onChange={(e) => setNewMessage({ ...newMessage, message: e.target.value })}
              rows="3"
            />
            <div className="auto-message-form-row">
              <input
                type="number"
                placeholder="Delay (ms)"
                value={newMessage.delay}
                onChange={(e) => setNewMessage({ ...newMessage, delay: parseInt(e.target.value) || 0 })}
                min="0"
                max="60000"
              />
              <span className="auto-message-delay-label">ms delay</span>
            </div>
            <button onClick={createMessage} className="auto-message-save-btn">Create Auto Message</button>
          </div>
        )}

        <div className="auto-message-list">
          {loading ? (
            <div className="auto-message-loading">Loading...</div>
          ) : messages.length === 0 ? (
            <div className="auto-message-empty">
              <span>🤖</span>
              <p>No auto messages yet</p>
              <p className="auto-message-empty-sub">Create your first automated message</p>
            </div>
          ) : (
            messages.map(msg => (
              <div key={msg._id} className="auto-message-item">
                <div className="auto-message-info">
                  <div className="auto-message-header-row">
                    <span className="auto-message-icon">{getTypeIcon(msg.type)}</span>
                    <span className="auto-message-type">{msg.type}</span>
                    <span className="auto-message-trigger">{getTriggerLabel(msg.trigger)}</span>
                    <span className={`auto-message-status ${msg.isActive ? 'active' : 'inactive'}`}>
                      {msg.isActive ? '🟢 Active' : '🔴 Inactive'}
                    </span>
                  </div>
                  <div className="auto-message-room">📁 {msg.room}</div>
                  <div className="auto-message-text">{msg.message}</div>
                  {msg.delay > 0 && (
                    <div className="auto-message-delay">⏱ {msg.delay}ms delay</div>
                  )}
                </div>
                <div className="auto-message-actions">
                  <button 
                    onClick={() => toggleActive(msg._id)} 
                    className="auto-message-toggle-btn"
                  >
                    {msg.isActive ? '⏸' : '▶️'}
                  </button>
                  <button 
                    onClick={() => deleteMessage(msg._id)} 
                    className="auto-message-delete-btn"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default AutoMessageManager;
