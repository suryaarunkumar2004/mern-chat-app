import React, { useState } from "react";

function EditMessage({ message, onSave, onCancel }) {
  const [text, setText] = useState(message.text);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() && text !== message.text) {
      onSave(message._id, text.trim());
    } else {
      onCancel();
    }
  };

  return (
    <div className="edit-message-container">
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoFocus
        />
        <div className="edit-actions">
          <button type="submit">Save</button>
          <button type="button" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export default EditMessage;
