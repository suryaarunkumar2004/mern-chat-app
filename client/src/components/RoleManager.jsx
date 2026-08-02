import React, { useState } from 'react';

function RoleManager({ user, onClose }) {
  const [role, setRole] = useState(user.role || 'user');

  const roles = [
    { value: 'user', label: '👤 User', description: 'Can send messages and react' },
    { value: 'moderator', label: '🛡️ Moderator', description: 'Can delete messages and pin' },
    { value: 'admin', label: '👑 Admin', description: 'Full control' },
  ];

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('http://localhost:5001/api/users/role', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role }),
      });

      if (response.ok) {
        onClose();
      }
    } catch (err) {
      console.error('Role update error:', err);
    }
  };

  return (
    <div className="role-modal-overlay" onClick={onClose}>
      <div className="role-modal" onClick={(e) => e.stopPropagation()}>
        <h3>Manage Roles</h3>
        {roles.map((r) => (
          <div
            key={r.value}
            className={`role-option ${role === r.value ? 'active' : ''}`}
            onClick={() => setRole(r.value)}
          >
            <div className="role-header">
              <span className="role-label">{r.label}</span>
              {role === r.value && <span className="role-check">✓</span>}
            </div>
            <div className="role-description">{r.description}</div>
          </div>
        ))}
        <button className="role-save-btn" onClick={handleSave}>Save</button>
      </div>
    </div>
  );
}

export default RoleManager;
