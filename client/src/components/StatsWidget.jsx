import React, { useState, useEffect } from 'react';
import { socket } from '../socket';
import { getUserStats, getUserActivity } from '../utils/analytics';

function StatsWidget({ onClose }) {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [realtime, setRealtime] = useState(null);

  useEffect(() => {
    loadStats();
    loadActivity();
    
    socket.on('stats_update', handleStatsUpdate);
    socket.emit('request_stats');
    
    return () => {
      socket.off('stats_update', handleStatsUpdate);
    };
  }, []);

  const handleStatsUpdate = (data) => {
    setRealtime(data);
  };

  const loadStats = async () => {
    setLoading(true);
    try {
      const data = await getUserStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadActivity = async () => {
    try {
      const data = await getUserActivity();
      setActivity(data);
    } catch (err) {
      console.error('Failed to load activity:', err);
    }
  };

  const getActionIcon = (action) => {
    const icons = {
      'message_sent': '💬',
      'reaction_added': '😊',
      'reaction_removed': '😐',
      'file_upload': '📎',
      'room_joined': '🚪',
      'room_left': '🚶',
      'message_edited': '✏️',
      'message_deleted': '🗑️',
      'sticker_used': '😄',
    };
    return icons[action] || '📝';
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="stats-widget-overlay" onClick={onClose}>
        <div className="stats-widget" onClick={(e) => e.stopPropagation()}>
          <div className="stats-loading">Loading stats...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="stats-widget-overlay" onClick={onClose}>
      <div className="stats-widget" onClick={(e) => e.stopPropagation()}>
        <div className="stats-header">
          <h3>📊 Analytics</h3>
          <button className="stats-close" onClick={onClose}>×</button>
        </div>

        {}
        {realtime && (
          <div className="stats-realtime">
            <div className="stats-realtime-item">
              <span className="stats-realtime-label">🟢 Online</span>
              <span className="stats-realtime-value">{realtime.onlineUsers}</span>
            </div>
            <div className="stats-realtime-item">
              <span className="stats-realtime-label">💬 Messages</span>
              <span className="stats-realtime-value">{realtime.totalMessages}</span>
            </div>
          </div>
        )}

        {}
        {stats && (
          <div className="stats-grid">
            <div className="stats-card">
              <div className="stats-number">{stats.totalMessages}</div>
              <div className="stats-label">Messages Sent</div>
            </div>
            <div className="stats-card">
              <div className="stats-number">{stats.reactions || 0}</div>
              <div className="stats-label">Reactions</div>
            </div>
            <div className="stats-card">
              <div className="stats-number">{stats.fileUploads || 0}</div>
              <div className="stats-label">Files Uploaded</div>
            </div>
            <div className="stats-card">
              <div className="stats-number">{stats.engagementScore || 0}%</div>
              <div className="stats-label">Engagement Score</div>
            </div>
            <div className="stats-card">
              <div className="stats-number">{stats.rank || 'Casual'}</div>
              <div className="stats-label">User Rank</div>
            </div>
            <div className="stats-card">
              <div className="stats-number">{stats.totalMessagesAll || 0}</div>
              <div className="stats-label">Total Messages</div>
            </div>
          </div>
        )}

        {}
        <div className="stats-activity">
          <h4>Recent Activity</h4>
          {activity.length === 0 ? (
            <div className="stats-no-activity">No activity yet</div>
          ) : (
            activity.slice(0, 10).map((item, index) => (
              <div key={index} className="stats-activity-item">
                <span className="stats-activity-icon">{getActionIcon(item.action)}</span>
                <span className="stats-activity-text">{item.action.replace(/_/g, ' ')}</span>
                <span className="stats-activity-time">{formatTime(item.timestamp)}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default StatsWidget;
