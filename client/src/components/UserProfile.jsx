import React, { useState } from 'react';
import axios from 'axios';

function UserProfile({ user, onClose, onUpdate }) {
  const [formData, setFormData] = useState({
    fullName: user.fullName || '',
    avatar: user.avatar || '',
    bio: user.bio || '',
    statusMessage: user.statusMessage || '',
    phoneNumber: user.phoneNumber || '',
    country: user.country || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [avatarPreview, setAvatarPreview] = useState(user.avatar || '');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Image must be under 2MB');
      return;
    }

    const formData = new FormData();
    formData.append('avatar', file);

    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.post(
        '/api/users/avatar',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.data.success) {
        const avatarUrl = response.data.avatarUrl;
        setAvatarPreview(avatarUrl);
        setFormData(prev => ({ ...prev, avatar: avatarUrl }));
        alert('✅ Avatar updated!');
      }
    } catch (err) {
      setError('Failed to upload avatar');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.put(
        '/api/users/profile',
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        const updatedUser = { ...user, ...response.data.user };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        onUpdate(updatedUser);
        alert('✅ Profile updated!');
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-modal-overlay" onClick={onClose}>
      <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="profile-modal-header">
          <h3>Edit Profile</h3>
          <button className="profile-close-btn" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="profile-avatar-section">
            <div className="profile-avatar-preview" style={{ width: '90px', height: '90px', borderRadius: '50%', overflow: 'hidden', background: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', border: '3px solid #818cf8' }}>
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Avatar"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={() => setAvatarPreview('')}
                />
              ) : (
                <span style={{ fontSize: '2.5rem', fontWeight: 700, color: 'white' }}>
                  {user?.username?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              )}
            </div>
            <input
              type="file"
              id="avatar-upload"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleAvatarUpload}
            />
            <button
              type="button"
              className="avatar-upload-btn"
              onClick={() => document.getElementById('avatar-upload').click()}
              disabled={loading}
            >
              {loading ? 'Uploading...' : 'Upload Image'}
            </button>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ fontSize: '0.85rem', color: '#a1a1aa', display: 'block', marginBottom: '0.5rem' }}>Or Pick a Server Avatar:</label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              {['🚀', '💻', '🎨', '⚡', '👑', '🛡️', '🦊', '🐉', '🐱', '🐼'].map((emoji, idx) => {
                const avatarUrl = `http://localhost:5001/uploads/avatars/avatar-${idx + 1}.svg`;
                return (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      setAvatarPreview(avatarUrl);
                      setFormData(prev => ({ ...prev, avatar: avatarUrl }));
                    }}
                    style={{
                      fontSize: '1.4rem',
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      border: formData.avatar === avatarUrl ? '2px solid #6366f1' : '1px solid rgba(255,255,255,0.15)',
                      background: 'rgba(255,255,255,0.06)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s'
                    }}
                    title={`Avatar ${idx + 1}`}
                  >
                    {emoji}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="profile-form-group">
            <label>Username</label>
            <input
              type="text"
              value={user.username}
              disabled
              className="profile-disabled-input"
            />
          </div>

          <div className="profile-form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Your full name"
            />
          </div>

          <div className="profile-form-group">
            <label>Bio</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Tell us about yourself..."
              rows="3"
              maxLength="500"
            />
            <span className="bio-counter">{formData.bio.length}/500</span>
          </div>

          <div className="profile-form-group">
            <label>Status Message</label>
            <input
              type="text"
              name="statusMessage"
              value={formData.statusMessage}
              onChange={handleChange}
              placeholder="What's on your mind?"
            />
          </div>

          <div className="profile-form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="+91 1234567890"
            />
          </div>

          <div className="profile-form-group">
            <label>Country</label>
            <select
              name="country"
              value={formData.country}
              onChange={handleChange}
            >
              <option value="">Select Country</option>
              <option value="US">United States</option>
              <option value="UK">United Kingdom</option>
              <option value="CA">Canada</option>
              <option value="AU">Australia</option>
              <option value="IN">India</option>
              <option value="DE">Germany</option>
              <option value="FR">France</option>
              <option value="JP">Japan</option>
              <option value="BR">Brazil</option>
              <option value="AE">UAE</option>
            </select>
          </div>

          {error && <div className="profile-error">{error}</div>}

          <button type="submit" className="profile-save-btn" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default UserProfile;
