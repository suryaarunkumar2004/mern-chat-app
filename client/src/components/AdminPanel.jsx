import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AdminPanel({ onClose }) {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [activeTab, setActiveTab] = useState('users');
  const [searchTerm, setSearchTerm] = useState('');
  const [forbidden, setForbidden] = useState(false);
  const [promoting, setPromoting] = useState(false);

  const token = localStorage.getItem('accessToken');

  useEffect(() => {
    fetchData();
    fetchMessages();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setForbidden(false);
    try {
      const [usersRes, statsRes] = await Promise.all([
        axios.get('/api/admin/users', { 
          headers: { Authorization: `Bearer ${token}` } 
        }),
        axios.get('/api/admin/stats', { 
          headers: { Authorization: `Bearer ${token}` } 
        })
      ]);
      setUsers(usersRes.data);
      setStats(statsRes.data);
    } catch (err) {
      if (err.response?.status === 403) {
        setForbidden(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await axios.get('/api/admin/messages', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(res.data);
    } catch (err) {
      console.error('Failed to fetch messages');
    }
  };

  const handlePromoteSelf = async () => {
    setPromoting(true);
    try {
      const res = await axios.post('/api/admin/promote-self', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
        savedUser.role = 'admin';
        localStorage.setItem('user', JSON.stringify(savedUser));
        alert('🎉 Admin access granted! Loading Admin Panel...');
        fetchData();
        fetchMessages();
      }
    } catch (err) {
      alert('Failed to claim admin access');
    } finally {
      setPromoting(false);
    }
  };

  const updateRole = async (userId, role) => {
    try {
      await axios.put(`/api/admin/users/${userId}/role`, 
        { role }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('✅ Role updated!');
      fetchData();
    } catch (err) {
      alert('❌ Failed to update role');
    }
  };

  const banUser = async (userId) => {
    if (!confirm('🚫 Ban this user?')) return;
    try {
      await axios.post(`/api/admin/users/${userId}/ban`,
        { reason: 'Violation of terms' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('✅ User banned!');
      fetchData();
    } catch (err) {
      alert('❌ Failed to ban user');
    }
  };

  const unbanUser = async (userId) => {
    try {
      await axios.post(`/api/admin/users/${userId}/unban`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('✅ User unbanned!');
      fetchData();
    } catch (err) {
      alert('❌ Failed to unban user');
    }
  };

  const deleteUser = async (userId) => {
    if (!confirm('🗑️ Delete this user permanently?')) return;
    try {
      await axios.delete(`/api/admin/users/${userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('✅ User deleted!');
      fetchData();
    } catch (err) {
      alert('❌ Failed to delete user');
    }
  };

  const deleteMessage = async (messageId) => {
    if (!confirm('🗑️ Delete this message?')) return;
    try {
      await axios.delete(`/api/admin/messages/${messageId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('✅ Message deleted!');
      fetchMessages();
    } catch (err) {
      alert('❌ Failed to delete message');
    }
  };

  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="admin-panel-overlay" onClick={onClose}>
        <div className="admin-panel" onClick={(e) => e.stopPropagation()}>
          <div className="admin-loading">
            <div className="loading-spinner"></div>
            <p>Loading admin panel...</p>
          </div>
        </div>
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="admin-panel-overlay" onClick={onClose}>
        <div className="admin-panel" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛡️</div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.5rem' }}>Admin Role Required</h3>
          <p style={{ opacity: 0.8, marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            Your current account is registered as a regular user. Claim admin privileges below to access full workspace control.
          </p>
          <button
            onClick={handlePromoteSelf}
            disabled={promoting}
            style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              color: 'white',
              border: 'none',
              borderRadius: 10,
              padding: '0.75rem 1.5rem',
              fontWeight: 700,
              fontSize: '1rem',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(99,102,241,0.4)',
              transition: 'transform 0.15s ease'
            }}
          >
            {promoting ? 'Promoting...' : '⚡ Claim Admin Role Now'}
          </button>
          <div style={{ marginTop: '1rem' }}>
            <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: '0.9rem' }}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-panel-overlay" onClick={onClose}>
      <div className="admin-panel" onClick={(e) => e.stopPropagation()}>
        <div className="admin-header">
          <h2>🛡️ Admin Panel</h2>
          <button className="admin-close" onClick={onClose}>×</button>
        </div>

        <div className="admin-tabs">
          <button 
            className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            👥 Users ({users.length})
          </button>
          <button 
            className={`admin-tab ${activeTab === 'messages' ? 'active' : ''}`}
            onClick={() => setActiveTab('messages')}
          >
            💬 Messages ({messages.length})
          </button>
          <button 
            className={`admin-tab ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            📊 Stats
          </button>
        </div>

        {activeTab === 'stats' && stats && (
          <div className="admin-stats-grid">
            <div className="stat-card">
              <span className="stat-number">{stats.totalUsers}</span>
              <span className="stat-label">Total Users</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{stats.onlineUsers}</span>
              <span className="stat-label">Online</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{stats.totalMessages}</span>
              <span className="stat-label">Messages</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{stats.bannedUsers}</span>
              <span className="stat-label">Banned</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{Math.floor((stats.uptime || 0) / 60 / 60)}h</span>
              <span className="stat-label">Uptime</span>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="admin-users">
            <div className="admin-search">
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="user-list">
              {filteredUsers.map(user => (
                <div key={user._id} className="admin-user-item">
                  <div className="admin-user-info">
                    <span className="admin-username">{user.username}</span>
                    <span className={`admin-role ${user.role}`}>{user.role}</span>
                    <span className={`admin-status ${user.isOnline ? 'online' : 'offline'}`}>
                      {user.isOnline ? '🟢' : '⚫'}
                    </span>
                    {user.isBanned && <span className="banned-tag">🚫 Banned</span>}
                  </div>
                  <div className="admin-user-actions">
                    <select 
                      value={user.role} 
                      onChange={(e) => updateRole(user._id, e.target.value)}
                    >
                      <option value="user">User</option>
                      <option value="moderator">Moderator</option>
                      <option value="admin">Admin</option>
                    </select>
                    {user.isBanned ? (
                      <button onClick={() => unbanUser(user._id)} className="unban-btn">Unban</button>
                    ) : (
                      <button onClick={() => banUser(user._id)} className="ban-btn">Ban</button>
                    )}
                    <button onClick={() => deleteUser(user._id)} className="delete-btn">🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'messages' && (
          <div className="admin-messages">
            <div className="messages-list">
              {messages.map(msg => (
                <div key={msg._id} className="admin-message-item">
                  <div className="admin-message-info">
                    <span className="msg-user">{msg.username}</span>
                    <span className="msg-room">{msg.room}</span>
                    <span className="msg-text">{msg.text?.slice(0, 50)}...</span>
                    <span className="msg-time">
                      {new Date(msg.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <button onClick={() => deleteMessage(msg._id)} className="delete-msg-btn">🗑️</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;
