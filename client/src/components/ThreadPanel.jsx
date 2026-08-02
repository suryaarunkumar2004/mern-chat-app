import React, { useState } from "react";
import Message from "./Message";

function ThreadPanel({
  activeThread,
  chat,
  username,
  onClose,
  onSendReply,
  onDeleteMessage,
  onReactMessage,
}) {
  const [replyText, setReplyText] = useState("");

  if (!activeThread) return null;

  const threadReplies = chat.filter(
    (m) => m.replyTo === activeThread._id || String(m.replyTo) === String(activeThread._id)
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onSendReply(activeThread._id, replyText.trim());
    setReplyText("");
  };

  return (
    <div className="thread-panel">
      <div className="thread-panel-header">
        <div>
          <h3>Thread Discussion</h3>
          <span className="thread-subtitle">
            Replying to {activeThread.username}
          </span>
        </div>
        <button className="thread-close-btn" onClick={onClose}>
          ×
        </button>
      </div>

      <div className="thread-panel-body">
        <div className="thread-replies-list">
          {threadReplies.map((msg, idx) => (
            <Message
              key={msg._id || idx}
              message={msg}
              isOwn={msg.username === username}
              currentUsername={username}
              onDelete={onDeleteMessage}
              onReact={onReactMessage}
            />
          ))}
        </div>
      </div>

      <form className="thread-panel-footer" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Reply in thread..."
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
        />
        <button type="submit">Reply</button>
      </form>
    </div>
  );
}

export default ThreadPanel;
