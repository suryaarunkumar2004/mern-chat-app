import React, { useState } from 'react';

function MessageForwarder({ message, roomsList = [], users = [], onForward, onClose }) {
  const [selectedDestinations, setSelectedDestinations] = useState([]);
  const [copiedLink, setCopiedLink] = useState(false);

  const allDestinations = [
    ...(roomsList || []).map(r => ({ id: r, name: r, type: 'channel', icon: '💬' })),
    ...(users || []).map(u => ({ id: `user-${u}`, name: u, type: 'user', icon: '👤' })),
  ];

  const toggleDestination = (destName) => {
    setSelectedDestinations(prev =>
      prev.includes(destName)
        ? prev.filter(d => d !== destName)
        : [...prev, destName]
    );
  };

  const handleForward = () => {
    if (selectedDestinations.length > 0) {
      onForward(message, selectedDestinations);
      onClose();
    }
  };

  const copyShareLink = () => {
    const textToCopy = `"${message.text}" — shared from NexusChat`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="forward-modal-overlay" onClick={onClose}>
      <div className="forward-modal" onClick={(e) => e.stopPropagation()}>
        <div className="forward-modal-header">
          <h4>↪ Forward / Share Message</h4>
          <button className="forward-close-btn" onClick={onClose}>×</button>
        </div>

        <div className="forward-preview-box">
          "{message.text?.slice(0, 120)}{message.text?.length > 120 ? '...' : ''}"
        </div>

        <div className="forward-share-actions">
          <button
            onClick={copyShareLink}
            className={`forward-copy-btn ${copiedLink ? 'copied' : ''}`}
          >
            {copiedLink ? '✓ Copied Share Text!' : '📋 Copy Share Text'}
          </button>
        </div>

        <p className="forward-label">Select channels or users to forward to:</p>

        <div className="forward-destinations-list">
          {allDestinations.map(dest => {
            const isSelected = selectedDestinations.includes(dest.name);
            return (
              <div
                key={dest.id}
                onClick={() => toggleDestination(dest.name)}
                className={`forward-destination-item ${isSelected ? 'selected' : ''}`}
              >
                <span>{dest.icon}</span>
                <span className="dest-name">{dest.name}</span>
                <input type="checkbox" checked={isSelected} onChange={() => {}} />
              </div>
            );
          })}
        </div>

        <button 
          onClick={handleForward}
          disabled={selectedDestinations.length === 0}
          className="forward-submit-btn"
        >
          Forward to {selectedDestinations.length} {selectedDestinations.length === 1 ? 'chat' : 'chats'}
        </button>
      </div>
    </div>
  );
}

export default MessageForwarder;
