import React, { useState } from "react";

const EMOJIS = {
  "👍": "Thumbs Up",
  "❤️": "Heart",
  "😂": "Laugh",
  "😮": "Surprise",
  "😢": "Sad",
  "🔥": "Fire",
  "🎉": "Celebrate",
  "💯": "100",
  "🤔": "Thinking",
  "👏": "Clap",
  "🙌": "Raising Hands",
  "💪": "Strong",
  "🤝": "Handshake",
  "✨": "Sparkle",
  "🌟": "Star"
};

function ReactionPicker({ onSelect, onClose, position }) {
  const [search, setSearch] = useState("");

  const filteredEmojis = Object.keys(EMOJIS).filter(key => 
    EMOJIS[key].toLowerCase().includes(search.toLowerCase()) ||
    key.includes(search)
  );

  return (
    <div className="reaction-picker-overlay" onClick={onClose}>
      <div 
        className="reaction-picker"
        style={{ 
          position: 'absolute',
          top: position?.y || '50%',
          left: position?.x || '50%',
          transform: 'translate(-50%, -50%)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="reaction-picker-header">
          <h4>Choose Reaction</h4>
          <button className="reaction-picker-close" onClick={onClose}>×</button>
        </div>
        <input
          type="text"
          placeholder="Search emojis..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="reaction-search"
        />
        <div className="reaction-grid">
          {filteredEmojis.map((emoji) => (
            <button
              key={emoji}
              className="reaction-option"
              onClick={() => onSelect(emoji)}
              title={EMOJIS[emoji]}
            >
              <span className="reaction-emoji">{emoji}</span>
              <span className="reaction-label">{EMOJIS[emoji]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ReactionPicker;
