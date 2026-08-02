import React from 'react';

function UserRoleBadge({ role }) {
  const roleColors = {
    admin: { bg: '#ef4444', color: 'white', label: '�� Admin' },
    moderator: { bg: '#f59e0b', color: '#0f172a', label: '🛡️ Mod' },
    user: { bg: '#3b82f6', color: 'white', label: '👤 User' },
  };

  const style = roleColors[role] || roleColors.user;

  return (
    <span 
      style={{
        background: style.bg,
        color: style.color,
        padding: '2px 10px',
        borderRadius: '12px',
        fontSize: '11px',
        fontWeight: '600',
        marginLeft: '8px',
      }}
    >
      {style.label}
    </span>
  );
}

export default UserRoleBadge;
