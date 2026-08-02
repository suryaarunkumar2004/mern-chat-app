import React, { useState, useEffect } from 'react';
import axios from 'axios';

function StatusUpdate({ username, onClose }) {
  const [status, setStatus] = useState('');
  const [statusHistory, setStatusHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStatusHistory();
  }, []);

  const fetchStatusHistory = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.get(
        `http://localhost:5001/api/users/status/${username}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStatusHistory(response.data || []);
    } catch (err) {
      console.error('Failed to fetch status history');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!status.trim()) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      await axios.post(
        'http://localhost:5001/api/users/status',
        { status: status.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('✅ Status updated!');
      setStatus('');
      fetchStatusHistory();
    } catch (err) {
      alert('Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="status-modal-overlay" onClick={onClose}>
      <div className="status-modal" onClick={(e) => e.stopPropagation()}>
        <div className="status-modal-header">
          <h3>📝 Status Update</h3>
          <button className="status-close-btn" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <textarea
            placeholder="What's on your mind?"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            rows="3"
            maxLength="200"
          />
          <div className="status-char-count">{status.length}/200</div>
          <button type="submit" disabled={loading || !status.trim()}>
            {loading ? 'Posting...' : 'Post Status'}
          </button>
        </form>

        <div className="status-history">
          <h4>Recent Status Updates</h4>
          {statusHistory.length === 0 ? (
            <p className="no-status">No status updates yet</p>
          ) : (
            statusHistory.map((item, index) => (
              <div key={index} className="status-item">
                <p>{item.status}</p>
                <span>{new Date(item.createdAt).toLocaleString()}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default StatusUpdate;
