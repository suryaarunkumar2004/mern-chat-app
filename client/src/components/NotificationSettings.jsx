import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { playSound, getAvailableSounds } from '../utils/soundManager';

function NotificationSettings({ onClose }) {
  const [settings, setSettings] = useState({
    sound: 'default.mp3',
    preview: true,
    groupMute: {},
    keywords: [],
    dndEnabled: false,
    dndStart: '22:00',
    dndEnd: '08:00',
  });
  const [newKeyword, setNewKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sounds] = useState(getAvailableSounds());

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.get(
        '/api/notifications/settings',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        const localSound = localStorage.getItem('selectedSound');
        setSettings({
          ...response.data.settings,
          ...(localSound ? { sound: localSound } : {})
        });
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      localStorage.setItem('selectedSound', settings.sound);
      const token = localStorage.getItem('accessToken');
      await axios.put(
        '/api/notifications/settings',
        settings,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('✅ Notification settings saved!');
      onClose();
    } catch (err) {
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSoundSelect = (soundFile) => {
    localStorage.setItem('selectedSound', soundFile);
    setSettings(prev => ({ ...prev, sound: soundFile }));
    playSound(soundFile);
  };

  const addKeyword = () => {
    if (newKeyword.trim() && !settings.keywords.includes(newKeyword.trim())) {
      setSettings(prev => ({
        ...prev,
        keywords: [...prev.keywords, newKeyword.trim()],
      }));
      setNewKeyword('');
    }
  };

  const removeKeyword = (keyword) => {
    setSettings(prev => ({
      ...prev,
      keywords: prev.keywords.filter(k => k !== keyword),
    }));
  };

  const toggleGroupMute = (group) => {
    setSettings(prev => ({
      ...prev,
      groupMute: {
        ...prev.groupMute,
        [group]: !prev.groupMute[group],
      }
    }));
  };

  if (loading) {
    return (
      <div className="notification-settings-overlay" onClick={onClose}>
        <div className="notification-settings-modal">
          <div className="settings-header">
            <h3>🔔 Loading...</h3>
          </div>
          <div className="loading-spinner" style={{ margin: '40px auto' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="notification-settings-overlay" onClick={onClose}>
      <div className="notification-settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="settings-header">
          <h3>🔔 Notification Settings</h3>
          <button className="settings-close" onClick={onClose}>×</button>
        </div>

        {}
        <div className="settings-section">
          <h4>🔊 Notification Sound</h4>
          <div className="sound-options">
            {sounds.map((sound) => (
              <button
                key={sound.file}
                className={`sound-option ${settings.sound === sound.file ? 'active' : ''}`}
                onClick={() => handleSoundSelect(sound.file)}
              >
                <span className="sound-icon">🔊</span>
                <span className="sound-name">{sound.name}</span>
                {settings.sound === sound.file && <span className="sound-check">✓</span>}
              </button>
            ))}
          </div>
        </div>

        {}
        <div className="settings-section">
          <h4>👁️ Message Preview</h4>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.preview}
              onChange={(e) => setSettings(prev => ({ ...prev, preview: e.target.checked }))}
            />
            <span className="toggle-slider"></span>
            <span className="toggle-label">
              {settings.preview ? 'Show message preview' : 'Hide message preview'}
            </span>
          </label>
        </div>

        {}
        <div className="settings-section">
          <h4>🔕 Mute Groups</h4>
          <div className="group-mute-list">
            {['General Lounge', 'Team Announcements', 'Project Discussion'].map((group) => (
              <div key={group} className="group-mute-item">
                <span className="group-name">{group}</span>
                <label className="toggle-switch small">
                  <input
                    type="checkbox"
                    checked={settings.groupMute[group] || false}
                    onChange={() => toggleGroupMute(group)}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            ))}
          </div>
        </div>

        {}
        <div className="settings-section">
          <h4>🔑 Keyword Alerts</h4>
          <div className="keyword-input">
            <input
              type="text"
              placeholder="Enter keyword (e.g., urgent)"
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
            />
            <button onClick={addKeyword}>Add</button>
          </div>
          <div className="keyword-list">
            {settings.keywords.map((keyword) => (
              <span key={keyword} className="keyword-tag">
                {keyword}
                <button onClick={() => removeKeyword(keyword)}>×</button>
              </span>
            ))}
            {settings.keywords.length === 0 && (
              <span style={{ color: '#6b7280', fontSize: '13px' }}>No keywords set</span>
            )}
          </div>
        </div>

        {}
        <div className="settings-section">
          <h4>🌙 Do Not Disturb</h4>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.dndEnabled}
              onChange={(e) => setSettings(prev => ({ ...prev, dndEnabled: e.target.checked }))}
            />
            <span className="toggle-slider"></span>
            <span className="toggle-label">
              {settings.dndEnabled ? 'DND enabled' : 'DND disabled'}
            </span>
          </label>
          {settings.dndEnabled && (
            <div className="dnd-time">
              <label>
                From
                <input
                  type="time"
                  value={settings.dndStart}
                  onChange={(e) => setSettings(prev => ({ ...prev, dndStart: e.target.value }))}
                />
              </label>
              <label>
                To
                <input
                  type="time"
                  value={settings.dndEnd}
                  onChange={(e) => setSettings(prev => ({ ...prev, dndEnd: e.target.value }))}
                />
              </label>
            </div>
          )}
        </div>

        <button className="settings-save-btn" onClick={saveSettings} disabled={saving}>
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}

export default NotificationSettings;
