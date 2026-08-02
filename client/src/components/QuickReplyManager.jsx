import React, { useState, useEffect } from 'react';
import axios from 'axios';

function QuickReplyManager({ onSelect, onClose }) {
  const [replies, setReplies] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newReply, setNewReply] = useState({ title: '', message: '', shortcut: '', category: 'custom' });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    fetchReplies();
  }, []);

  const fetchReplies = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.get('http://localhost:5001/api/quick-replies', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReplies(response.data);
    } catch (err) {
      console.error('Failed to fetch quick replies:', err);
    } finally {
      setLoading(false);
    }
  };

  const createReply = async () => {
    if (!newReply.title || !newReply.message) {
      alert('Title and message required');
      return;
    }
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.post('http://localhost:5001/api/quick-replies', newReply, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReplies([response.data.reply, ...replies]);
      setShowCreate(false);
      setNewReply({ title: '', message: '', shortcut: '', category: 'custom' });
    } catch (err) {
      alert('Failed to create quick reply');
    }
  };

  const useReply = async (reply) => {
    try {
      const token = localStorage.getItem('accessToken');
      await axios.post(`http://localhost:5001/api/quick-replies/${reply._id}/use`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onSelect(reply.message);
    } catch (err) {
      console.error('Failed to use reply:', err);
    }
  };

  const deleteReply = async (id) => {
    if (!confirm('Delete this quick reply?')) return;
    try {
      const token = localStorage.getItem('accessToken');
      await axios.delete(`http://localhost:5001/api/quick-replies/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReplies(replies.filter(r => r._id !== id));
    } catch (err) {
      alert('Failed to delete quick reply');
    }
  };

  const categories = ['all', 'greeting', 'support', 'sales', 'custom', 'auto'];
  const filteredReplies = replies.filter(r => {
    const matchesCategory = selectedCategory === 'all' || r.category === selectedCategory;
    const matchesSearch = r.title.toLowerCase().includes(search.toLowerCase()) ||
                          r.message.toLowerCase().includes(search.toLowerCase()) ||
                          (r.shortcut && r.shortcut.toLowerCase().includes(search.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="quick-reply-overlay" onClick={onClose}>
      <div className="quick-reply-modal" onClick={(e) => e.stopPropagation()}>
        <div className="quick-reply-header">
          <h3>⚡ Quick Replies</h3>
          <div>
            <button className="quick-reply-create-btn" onClick={() => setShowCreate(!showCreate)}>
              {showCreate ? '✕' : '+ New'}
            </button>
            <button className="quick-reply-close" onClick={onClose}>×</button>
          </div>
        </div>

        {showCreate && (
          <div className="quick-reply-form">
            <input
              type="text"
              placeholder="Title..."
              value={newReply.title}
              onChange={(e) => setNewReply({ ...newReply, title: e.target.value })}
            />
            <textarea
              placeholder="Message..."
              value={newReply.message}
              onChange={(e) => setNewReply({ ...newReply, message: e.target.value })}
              rows="3"
            />
            <div className="quick-reply-form-row">
              <input
                type="text"
                placeholder="Shortcut (e.g., /hi)"
                value={newReply.shortcut}
                onChange={(e) => setNewReply({ ...newReply, shortcut: e.target.value })}
              />
              <select
                value={newReply.category}
                onChange={(e) => setNewReply({ ...newReply, category: e.target.value })}
              >
                <option value="greeting">Greeting</option>
                <option value="support">Support</option>
                <option value="sales">Sales</option>
                <option value="custom">Custom</option>
                <option value="auto">Auto</option>
              </select>
            </div>
            <button onClick={createReply} className="quick-reply-save-btn">Save Reply</button>
          </div>
        )}

        <div className="quick-reply-search">
          <input
            type="text"
            placeholder="Search by title, message, or shortcut..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="quick-reply-categories">
          {categories.map(cat => (
            <button
              key={cat}
              className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        <div className="quick-reply-list">
          {loading ? (
            <div className="quick-reply-loading">Loading...</div>
          ) : filteredReplies.length === 0 ? (
            <div className="quick-reply-empty">
              <span>💬</span>
              <p>No quick replies yet</p>
              <p className="quick-reply-empty-sub">Create your first quick reply</p>
            </div>
          ) : (
            filteredReplies.map(reply => (
              <div key={reply._id} className="quick-reply-item">
                <div className="quick-reply-info">
                  <div className="quick-reply-title">{reply.title}</div>
                  <div className="quick-reply-message">{reply.message}</div>
                  <div className="quick-reply-meta">
                    {reply.shortcut && <span className="quick-reply-shortcut">⌨️ {reply.shortcut}</span>}
                    <span className="quick-reply-category">{reply.category}</span>
                    <span className="quick-reply-usage">Used {reply.usageCount || 0}x</span>
                  </div>
                </div>
                <div className="quick-reply-actions">
                  <button onClick={() => useReply(reply)} className="quick-reply-use-btn">Use</button>
                  <button onClick={() => deleteReply(reply._id)} className="quick-reply-delete-btn">🗑️</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default QuickReplyManager;
