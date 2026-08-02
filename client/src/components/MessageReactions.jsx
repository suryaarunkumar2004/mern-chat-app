import React, { useState } from "react";
import ReactionPicker from "./ReactionPicker";

function MessageReactions({ reactions, onReact, currentUser, messageId }) {
  const [showPicker, setShowPicker] = useState(false);
  const [pickerPosition, setPickerPosition] = useState({ x: 0, y: 0 });

  const handleReactionClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPickerPosition({ 
      x: rect.left + rect.width / 2, 
      y: rect.top - 10 
    });
    setShowPicker(true);
  };

  const handleReactionSelect = (emoji) => {
    onReact(messageId, emoji);
    setShowPicker(false);
  };

  const groupedReactions = reactions?.reduce((acc, r) => {
    if (!acc[r.emoji]) acc[r.emoji] = [];
    acc[r.emoji].push(r.username);
    return acc;
  }, {}) || {};

  return (
    <div className="message-reactions-container">
      <button className="add-reaction-btn" onClick={handleReactionClick}>
        ➕
      </button>

      {Object.entries(groupedReactions).map(([emoji, users]) => (
        <button
          key={emoji}
          className={`reaction-pill ${users.includes(currentUser) ? 'reacted' : ''}`}
          onClick={() => onReact(messageId, emoji)}
          title={users.join(', ')}
        >
          {emoji} {users.length > 1 && <span className="reaction-count">{users.length}</span>}
        </button>
      ))}

      {showPicker && (
        <ReactionPicker
          onSelect={handleReactionSelect}
          onClose={() => setShowPicker(false)}
          position={pickerPosition}
        />
      )}
    </div>
  );
}

export default MessageReactions;
