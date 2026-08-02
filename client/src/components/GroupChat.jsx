import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { socket } from '../socket';

function GroupChat({ group, username, onBack, onGroupUpdate }) {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMembers, setShowMembers] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [roomName] = useState(`group_${group._id}`);

  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchMessages();
    fetchMembers();
    checkAdminStatus();

    socket.emit('join_room', { username, room: roomName });

    socket.on('receive_message', handleNewMessage);

    return () => {
      socket.off('receive_message', handleNewMessage);
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.get(
        `http://localhost:5001/api/messages/${encodeURIComponent(roomName)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessages(response.data);
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMembers = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.get(
        `http://localhost:5001/api/groups/${group._id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMembers(response.data.members || []);
    } catch (err) {
      console.error('Failed to fetch members:', err);
    }
  };

  const checkAdminStatus = () => {
    setIsAdmin(group.admins?.includes(username) || false);
  };

  const handleNewMessage = (msg) => {
    if (msg.room === roomName) {
      setMessages(prev => [...prev, msg]);
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const tempMsg = {
      _id: `temp-${Date.now()}`,
      username: username,
      text: message.trim(),
      room: roomName,
      createdAt: new Date().toISOString(),
    };

    setMessages(prev => [...prev, tempMsg]);

    socket.emit('send_message', {
      username: username,
      room: roomName,
      text: message.trim(),
    });

    setMessage('');
  };

  const generateInviteLink = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.post(
        `http://localhost:5001/api/groups/${group._id}/invite`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setInviteLink(response.data.inviteLink);
      alert('Invite link copied to clipboard!');
      navigator.clipboard.writeText(response.data.inviteLink);
    } catch (err) {
      alert('Failed to generate invite link');
    }
  };

  const removeMember = async (memberUsername) => {
    if (!confirm(`Remove ${memberUsername} from the group?`)) return;
    try {
      const token = localStorage.getItem('accessToken');
      await axios.delete(
        `http://localhost:5001/api/groups/${group._id}/members/${memberUsername}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchMembers();
    } catch (err) {
      alert('Failed to remove member');
    }
  };

  const leaveGroup = async () => {
    if (!confirm('Leave this group?')) return;
    try {
      const token = localStorage.getItem('accessToken');
      await axios.post(
        `http://localhost:5001/api/groups/${group._id}/leave`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onBack();
    } catch (err) {
      alert('Failed to leave group');
    }
  };

  const getAvatarColor = (name) => {
    const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#06b6d4'];
    return colors[name?.length % colors.length] || '#6366f1';
  };

  return (
    <div className="group-chat-container">
      <div className="group-chat-header">
        <button className="back-btn" onClick={onBack}>←</button>
        <div className="group-chat-info" onClick={() => setShowMembers(!showMembers)}>
          <div className="group-chat-avatar">
            {group.avatar ? (
              <img src={group.avatar} alt={group.name} />
            ) : (
              <span>{group.name.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div>
            <div className="group-chat-name">{group.name}</div>
            <div className="group-chat-members">{members.length} members</div>
          </div>
        </div>
        <div className="group-chat-actions">
          {isAdmin && (
            <>
              <button className="group-action-btn" onClick={generateInviteLink} title="Invite">
                🔗
              </button>
              <button className="group-action-btn" onClick={() => setShowSettings(!showSettings)} title="Settings">
                ⚙️
              </button>
            </>
          )}
          <button className="group-action-btn leave-btn" onClick={leaveGroup} title="Leave">
            🚪
          </button>
        </div>
      </div>

      {showMembers && (
        <div className="group-members-panel">
          <h4>Members</h4>
          {members.map(member => (
            <div key={member.username} className="member-item">
              <span className="member-name">{member.username}</span>
              {member.role === 'admin' && <span className="admin-badge">👑 Admin</span>}
              {member.role === 'moderator' && <span className="mod-badge">🛡️ Mod</span>}
              {isAdmin && member.username !== username && (
                <button 
                  className="remove-member-btn"
                  onClick={() => removeMember(member.username)}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          <button className="close-members-btn" onClick={() => setShowMembers(false)}>Close</button>
        </div>
      )}

      <div className="group-chat-messages">
        {loading ? (
          <div className="loading-messages">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="no-messages">
            <span>��</span>
            <p>No messages yet</p>
            <p className="no-messages-sub">Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => {
            if (msg.username === 'System') {
              return <div key={msg._id} className="system-message">{msg.text}</div>;
            }
            const isOwn = msg.username === username;
            return (
              <div key={msg._id} className={`message ${isOwn ? 'own' : ''}`}>
                <div 
                  className="message-avatar"
                  style={{ background: getAvatarColor(msg.username) }}
                >
                  {msg.username.charAt(0).toUpperCase()}
                </div>
                <div className="message-content">
                  <div className="message-header">
                    <span className={`message-author ${isOwn ? 'own' : ''}`}>
                      {msg.username}
                    </span>
                    <span className="message-time">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="message-text">{msg.text}</div>
                </div>
              </div>
            );
          })
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="group-chat-input">
        <form onSubmit={sendMessage}>
          <input
            type="text"
            placeholder={`Message ${group.name}...`}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button type="submit">Send</button>
        </form>
      </div>
    </div>
  );
}

export default GroupChat;
