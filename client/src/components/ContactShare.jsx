import React, { useState } from 'react';

function ContactShare({ onShare, onClose }) {
  const [contactName, setContactName] = useState('');
  const [contactNumber, setContactNumber] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!contactName.trim() || !contactNumber.trim()) return;
    onShare({ name: contactName.trim(), number: contactNumber.trim() });
    onClose();
  };

  return (
    <div className="contact-share-overlay" onClick={onClose}>
      <div className="contact-share-modal" onClick={(e) => e.stopPropagation()}>
        <h3>📇 Share Contact</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Contact Name"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Phone Number"
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
            required
          />
          <div className="contact-share-actions">
            <button type="button" onClick={onClose}>Cancel</button>
            <button type="submit">Share</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ContactShare;
