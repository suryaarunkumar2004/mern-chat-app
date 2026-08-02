import React, { useState } from 'react';
import axios from 'axios';

function Feedback({ onClose }) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [category, setCategory] = useState('general');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      alert('Please select a rating');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      await axios.post(
        'http://localhost:5001/api/analytics/feedback',
        { rating, comment, category },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSubmitted(true);
    } catch (err) {
      alert('Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="feedback-overlay" onClick={onClose}>
        <div className="feedback-modal" onClick={(e) => e.stopPropagation()}>
          <div className="feedback-success">
            <span className="feedback-success-icon">🎉</span>
            <h3>Thank You!</h3>
            <p>Your feedback helps us improve NexusChat.</p>
            <button onClick={onClose} className="feedback-close-btn">Close</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="feedback-overlay" onClick={onClose}>
      <div className="feedback-modal" onClick={(e) => e.stopPropagation()}>
        <div className="feedback-header">
          <h3>💬 Rate Your Experience</h3>
          <button className="feedback-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="feedback-rating">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={`feedback-star ${star <= (hoveredRating || rating) ? 'active' : ''}`}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
              >
                ⭐
              </span>
            ))}
          </div>

          <div className="feedback-category">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="general">General</option>
              <option value="features">Features</option>
              <option value="performance">Performance</option>
              <option value="ui">UI/UX</option>
              <option value="support">Support</option>
            </select>
          </div>

          <div className="feedback-comment">
            <textarea
              placeholder="Tell us what you think..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows="4"
              maxLength="500"
            />
            <span className="feedback-char-count">{comment.length}/500</span>
          </div>

          <button type="submit" className="feedback-submit-btn" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Feedback;
