import React from "react";

function TypingAvatars({ users }) {
  if (!users || users.length === 0) return null;

  return (
    <div className="typing-avatars-container">
      <div className="typing-avatars">
        {users.slice(0, 3).map((user, index) => (
          <div 
            key={user} 
            className="typing-avatar"
            style={{ marginLeft: index > 0 ? '-8px' : '0' }}
          >
            {user.charAt(0).toUpperCase()}
          </div>
        ))}
        {users.length > 3 && (
          <div className="typing-avatar more">+{users.length - 3}</div>
        )}
      </div>
      <span className="typing-text">
        {users.length === 1 ? `${users[0]} is typing...` : `${users.length} people are typing...`}
      </span>
    </div>
  );
}

export default TypingAvatars;
