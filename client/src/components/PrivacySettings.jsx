import React, { useState } from 'react';
import axios from 'axios';

function PrivacySettings({ username, onClose }) {
  const [loading, setLoading] = useState(false);
  const [blockUser, setBlockUser] = useState('');
  const [reportUser, setReportUser] = useState('');
  const [reportReason, setReportReason] = useState('');

  const handleBlock = async (e) => {
    e.preventDefault();
    if (!blockUser.trim()) return;
    if (!confirm(`Block ${blockUser}?`)) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      await axios.post(
        `http://localhost:5001/api/users/block/${blockUser}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`✅ ${blockUser} has been blocked`);
      setBlockUser('');
    } catch (err) {
      alert('Failed to block user');
    } finally {
      setLoading(false);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    if (!reportUser.trim()) return;
    if (!confirm(`Report ${reportUser}?`)) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      await axios.post(
        `http://localhost:5001/api/users/report/${reportUser}`,
        { reason: reportReason || 'No reason provided' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`✅ ${reportUser} has been reported`);
      setReportUser('');
      setReportReason('');
    } catch (err) {
      alert('Failed to report user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="privacy-modal-overlay" onClick={onClose}>
      <div className="privacy-modal" onClick={(e) => e.stopPropagation()}>
        <div className="privacy-header">
          <h3>🔒 Privacy Settings</h3>
          <button className="privacy-close" onClick={onClose}>×</button>
        </div>

        <div className="privacy-section">
          <h4>Block User</h4>
          <form onSubmit={handleBlock}>
            <input
              type="text"
              placeholder="Enter username to block..."
              value={blockUser}
              onChange={(e) => setBlockUser(e.target.value)}
            />
            <button type="submit" disabled={loading}>
              {loading ? '...' : 'Block'}
            </button>
          </form>
        </div>

        <div className="privacy-section">
          <h4>Report User</h4>
          <form onSubmit={handleReport}>
            <input
              type="text"
              placeholder="Enter username to report..."
              value={reportUser}
              onChange={(e) => setReportUser(e.target.value)}
            />
            <input
              type="text"
              placeholder="Reason (optional)"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
            />
            <button type="submit" disabled={loading}>
              {loading ? '...' : 'Report'}
            </button>
          </form>
        </div>

        <div className="privacy-section">
          <h4>Your Profile</h4>
          <p className="privacy-info">
            👤 Username: <strong>{username}</strong>
          </p>
          <p className="privacy-info">
            🔒 Last Seen: <span className="last-seen">Only visible to people you chat with</span>
          </p>
          <p className="privacy-info">
            ✓ Read Receipts: <span className="privacy-badge">Enabled</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default PrivacySettings;
