import React, { useState, useRef, useEffect } from "react";

const QUICK_EMOJIS = ["👍", "❤️", "😂", "🔥", "🎉"];

function isImageUrl(url) {
  if (typeof url !== "string") return false;
  return (
    url.startsWith("data:image/") ||
    url.match(/\.(jpeg|jpg|gif|png|webp|svg)($|\?)/i) != null
  );
}

function Message({
  message,
  isOwn,
  currentUsername,
  onDelete,
  onReact,
  onPin,
  onReply,
  onForward,
  quotedMessage,
}) {
  const [showActions, setShowActions] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const timeoutRef = useRef(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setShowActions(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setShowActions(false);
    }, 300);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleActionClick = (callback) => (e) => {
    e.stopPropagation();
    callback();
    setTimeout(() => {
      setShowActions(false);
    }, 200);
  };

  if (message.username === "System") {
    return <div className="system-msg">{message.text}</div>;
  }

  const time = new Date(message.createdAt || Date.now()).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const initial = (message.username || "?").charAt(0).toUpperCase();
  const hasImage = isImageUrl(message.text);
  const isGif = message.isGif || false;
  const isVoice = message.isVoice || false;

  const reactionMap = {};
  (message.reactions || []).forEach((r) => {
    if (!reactionMap[r.emoji]) reactionMap[r.emoji] = [];
    reactionMap[r.emoji].push(r.username);
  });
  const hasReactions = Object.keys(reactionMap).length > 0;

  const isTemp = String(message._id).startsWith("temp-");

  return (
    <div
      className={`msg-container ${isOwn ? "me" : "other"}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {!isOwn && (
        <div className="avatar-circle" title={message.username}>
          {initial}
        </div>
      )}

      <div className="msg-bubble-wrapper">
        {!isOwn && (
          <span className="msg-sender-name">{message.username}</span>
        )}

        {quotedMessage && (
          <div className={`quoted-block ${isOwn ? "quoted-own" : "quoted-other"}`}>
            <div className="quoted-stripe" />
            <div className="quoted-inner">
              <span className="quoted-author">
                {quotedMessage.username === currentUsername
                  ? "You"
                  : quotedMessage.username}
              </span>
              <span className="quoted-text">
                {isImageUrl(quotedMessage.text)
                  ? "📷 Photo"
                  : quotedMessage.text?.slice(0, 80) +
                    (quotedMessage.text?.length > 80 ? "…" : "")}
              </span>
            </div>
          </div>
        )}

        <div className={`msg-box ${message.isPinned ? "pinned-msg-box" : ""}`}>
          {hasImage ? (
            <div className="media-attachment-container">
              <img
                src={message.text}
                alt="Shared"
                className="chat-inline-image"
                onClick={() => setPreviewImage(message.text)}
              />
            </div>
          ) : isGif ? (
            <div className="gif-container">
              <img src={message.text} alt="GIF" className="chat-gif" />
            </div>
          ) : isVoice ? (
            <div className="voice-message">
              <audio src={message.text} controls className="voice-audio" />
              {message.duration && (
                <span className="voice-duration">
                  {Math.floor(message.duration / 60)}:
                  {(message.duration % 60).toString().padStart(2, '0')}
                </span>
              )}
            </div>
          ) : (
            <p className="text">{message.text}</p>
          )}

          {Array.isArray(message.attachments) && message.attachments.length > 0 && (
            <div className="message-attachments">
              {message.attachments.map((att, idx) => (
                <div key={idx} className="attachment-item">
                  {att.fileType?.startsWith('image/') || isImageUrl(att.url) ? (
                    <img
                      src={att.url}
                      alt={att.fileName || "Attachment"}
                      className="chat-inline-image"
                      onClick={() => setPreviewImage(att.url)}
                    />
                  ) : (
                    <a
                      href={att.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="attachment-link"
                      download={att.fileName || "download"}
                    >
                      <span className="attachment-icon">📄</span>
                      <span className="attachment-name">{att.fileName || "File"}</span>
                      {att.fileSize && (
                        <span className="attachment-size">
                          {(att.fileSize / 1024 / 1024).toFixed(2)} MB
                        </span>
                      )}
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="msg-meta">
            {message.isPinned && <span className="pinned-tag">📌</span>}
            {message.editedAt && <span className="edited-tag">(edited)</span>}
            <span className="time">{time}</span>
            {isOwn && <span className="double-tick">✓✓</span>}
          </div>
        </div>

        {hasReactions && (
          <div className={`reactions-row ${isOwn ? "reactions-own" : ""}`}>
            {Object.entries(reactionMap).map(([emoji, users]) => {
              const iMine = users.includes(currentUsername);
              return (
                <button
                  key={emoji}
                  className={`reaction-pill${iMine ? " reacted" : ""}`}
                  onClick={() => {
                    if (!isTemp && onReact) {
                      onReact(message._id, emoji);
                    }
                  }}
                  title={users.join(", ")}
                >
                  {emoji}
                  {users.length > 1 && (
                    <span className="reaction-count">{users.length}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {showActions && !isTemp && (
          <div
            className={`msg-action-bar ${isOwn ? "action-bar-own" : "action-bar-other"}`}
            onMouseEnter={() => {
              if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
              }
            }}
            onMouseLeave={() => {
              timeoutRef.current = setTimeout(() => {
                setShowActions(false);
              }, 200);
            }}
          >
            {QUICK_EMOJIS.map((e) => (
              <button
                key={e}
                className="action-emoji-btn"
                title={e}
                onClick={handleActionClick(() => {
                  if (!isTemp && onReact) {
                    onReact(message._id, e);
                  }
                })}
              >
                {e}
              </button>
            ))}

            <span className="action-divider" />

            <button
              className="action-btn"
              title="Reply"
              onClick={handleActionClick(() => {
                onReply && onReply(message);
              })}
            >
              ↩
            </button>

            <button
              className="action-btn"
              title="Forward"
              onClick={handleActionClick(() => {
                onForward && onForward(message);
              })}
            >
              📤
            </button>

            <button
              className="action-btn"
              title={message.isPinned ? "Unpin" : "Pin"}
              onClick={handleActionClick(() => {
                if (!isTemp && onPin) {
                  onPin(message._id);
                }
              })}
            >
              📌
            </button>

            {isOwn && (
              <button
                className="action-btn action-delete-btn"
                title="Delete"
                onClick={handleActionClick(() => {
                  onDelete && onDelete(message._id);
                })}
              >
                🗑️
              </button>
            )}
          </div>
        )}
      </div>

      {isOwn && (
        <div className="avatar-circle own-avatar" title="You">
          {currentUsername ? currentUsername.charAt(0).toUpperCase() : "Y"}
        </div>
      )}

      {previewImage && (
        <div
          className="image-lightbox-backdrop"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="image-lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={previewImage} alt="Preview" />
            <button
              className="lightbox-close"
              onClick={() => setPreviewImage(null)}
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Message;
