import React, { useState, useEffect, useRef } from 'react';

function MentionSuggestions({ query, users, onSelect, position }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const containerRef = useRef(null);

  const filteredUsers = users.filter(u => 
    u.toLowerCase().includes(query.toLowerCase()) && query.length > 0
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(i => Math.min(i + 1, filteredUsers.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(i => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && filteredUsers.length > 0) {
        e.preventDefault();
        onSelect(filteredUsers[selectedIndex]);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [filteredUsers, selectedIndex, onSelect]);

  if (filteredUsers.length === 0) return null;

  return (
    <div 
      className="mention-suggestions"
      style={{ 
        position: 'absolute',
        bottom: '100%',
        left: position?.x || 0,
        marginBottom: '8px'
      }}
      ref={containerRef}
    >
      {filteredUsers.map((user, index) => (
        <div
          key={user}
          className={`mention-suggestion ${index === selectedIndex ? 'selected' : ''}`}
          onClick={() => onSelect(user)}
          onMouseEnter={() => setSelectedIndex(index)}
        >
          <span className="mention-avatar">{user.charAt(0).toUpperCase()}</span>
          <span className="mention-username">{user}</span>
        </div>
      ))}
    </div>
  );
}

export default MentionSuggestions;
