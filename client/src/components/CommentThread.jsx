import React, { useState } from "react";

function CommentThread({ message, comments, onAddComment, onDeleteComment, currentUser }) {
  const [newComment, setNewComment] = useState("");
  const [showThread, setShowThread] = useState(false);

  const handleAddComment = (e) => {
    e.preventDefault();
    if (newComment.trim()) {
      onAddComment(message._id, newComment.trim());
      setNewComment("");
    }
  };

  return (
    <div className="comment-thread-container">
      <button 
        className="comment-toggle-btn"
        onClick={() => setShowThread(!showThread)}
      >
        💬 {comments?.length || 0} comments
      </button>

      {showThread && (
        <div className="comment-thread">
          <div className="comment-list">
            {comments?.map((comment) => (
              <div key={comment._id} className="comment-item">
                <div className="comment-avatar">
                  {comment.username?.charAt(0).toUpperCase()}
                </div>
                <div className="comment-content">
                  <div className="comment-header">
                    <span className="comment-author">{comment.username}</span>
                    <span className="comment-time">
                      {new Date(comment.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="comment-text">{comment.text}</p>
                  {comment.username === currentUser && (
                    <button 
                      className="comment-delete-btn"
                      onClick={() => onDeleteComment(comment._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form className="comment-form" onSubmit={handleAddComment}>
            <input
              type="text"
              placeholder="Write a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
            />
            <button type="submit">Post</button>
          </form>
        </div>
      )}
    </div>
  );
}

export default CommentThread;
