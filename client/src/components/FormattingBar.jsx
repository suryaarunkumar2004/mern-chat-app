import React from 'react';

function FormattingBar({ onFormat, onClose, onInsertEmoji }) {
  const formats = [
    { icon: 'B', label: 'Bold', format: '**', wrap: true },
    { icon: 'I', label: 'Italic', format: '*', wrap: true },
    { icon: 'U', label: 'Underline', format: '__', wrap: true },
    { icon: 'S', label: 'Strike', format: '~~', wrap: true },
    { icon: '`', label: 'Code', format: '`', wrap: true },
    { icon: '📎', label: 'Link', format: '[text](url)', wrap: false },
    { icon: '#', label: 'Header', format: '# ', wrap: false },
    { icon: '•', label: 'List', format: '- ', wrap: false },
    { icon: '>', label: 'Quote', format: '> ', wrap: false },
    { icon: '```', label: 'Code Block', format: '```\n\n```', wrap: false },
  ];

  const emojis = ['😊', '👍', '❤️', '😂', '🔥', '🎉', '🙏', '✨', '🌟', '💯', '🤔', '👏'];

  const handleFormat = (btn) => {
    onFormat(btn);
  };

  return (
    <div className="formatting-bar">
      <button className="formatting-close" onClick={onClose}>✕</button>
      <div className="formatting-buttons">
        {formats.map((btn) => (
          <button
            key={btn.label}
            className="format-btn"
            onClick={() => handleFormat(btn)}
            title={btn.label}
          >
            {btn.icon}
          </button>
        ))}
      </div>
      <div className="formatting-emoji-row">
        {emojis.map((emoji) => (
          <button
            key={emoji}
            className="format-emoji-btn"
            onClick={() => onInsertEmoji(emoji)}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}

export default FormattingBar;
