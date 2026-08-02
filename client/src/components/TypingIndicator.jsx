import React from "react";

function TypingIndicator({ users }) {
  if (!users || users.length === 0) return null;
  
  const names = users.join(", ");
  const isPlural = users.length > 1;
  
  return (
    <div className="typing-indicator-container">
      <div className="typing-indicator">
        <span className="typing-dot"></span>
        <span className="typing-dot"></span>
        <span className="typing-dot"></span>
      </div>
      <span className="typing-text">
        {names} {isPlural ? "are" : "is"} typing...
      </span>
    </div>
  );
}

export default TypingIndicator;
