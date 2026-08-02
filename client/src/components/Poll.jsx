import React, { useState } from 'react';
import axios from 'axios';

function Poll({ poll: initialPoll, onVote, onClose }) {
  const [poll, setPoll] = useState(initialPoll);
  const [selectedOption, setSelectedOption] = useState(null);
  const [voting, setVoting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [error, setError] = useState('');

  const currentUsername = localStorage.getItem('username') || (() => {
    try { return JSON.parse(localStorage.getItem('user') || '{}').username; } catch(e) { return ''; }
  })();

  const isExpired = poll?.expiresAt ? new Date(poll.expiresAt) < new Date() : false;
  const totalVotes = poll?.options?.reduce((sum, opt) => sum + (opt.votes?.length || 0), 0) || 0;
  const hasVoted = poll?.options?.some(opt => opt.votes?.includes(currentUsername));

  const handleVote = async () => {
    if (selectedOption === null || isExpired) return;
    setVoting(true);
    setError('');
    try {
      const token = localStorage.getItem('accessToken');
      const res = await axios.post(
        `http://localhost:5001/api/polls/${poll._id}/vote`,
        { optionIndex: selectedOption },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.poll) {
        setPoll(res.data.poll);
      } else {
        const updatedOpts = [...poll.options];
        if (!updatedOpts[selectedOption].votes.includes(currentUsername)) {
          updatedOpts[selectedOption].votes.push(currentUsername);
        }
        setPoll({ ...poll, options: updatedOpts });
      }
      onVote?.();
      setShowResults(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit vote');
    } finally {
      setVoting(false);
    }
  };

  if (hasVoted || showResults || isExpired) {
    return (
      <div className="poll-container poll-results-view" style={{ background: 'rgba(99,102,241,0.06)', borderRadius: 12, padding: '1rem', border: '1px solid rgba(99,102,241,0.3)', color: 'inherit' }}>
        <div className="poll-header" style={{ marginBottom: '0.75rem' }}>
          <div className="poll-question" style={{ fontWeight: 700, fontSize: '1.05rem', color: 'inherit' }}>📊 {poll.question}</div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.2rem' }}>
            {hasVoted && <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#10b981' }}>✓ You voted</span>}
            {isExpired && <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ef4444' }}>⌛ Poll Expired</span>}
          </div>
        </div>
        {poll.options.map((opt, idx) => {
          const voteCount = opt.votes?.length || 0;
          const percentage = totalVotes > 0 ? (voteCount / totalVotes) * 100 : 0;
          const userVotedThis = opt.votes?.includes(currentUsername);
          const voterNames = opt.votes && opt.votes.length > 0 ? opt.votes.join(', ') : 'No votes yet';

          return (
            <div key={idx} className="poll-result-bar" style={{ marginBottom: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.3rem', color: 'inherit' }}>
                <span>{opt.text} {userVotedThis && '✓'}</span>
                <span style={{ opacity: 0.8 }}>{voteCount} {voteCount === 1 ? 'vote' : 'votes'} ({percentage.toFixed(0)}%)</span>
              </div>
              <div style={{ height: 10, background: 'rgba(128,128,128,0.2)', borderRadius: 5, overflow: 'hidden', marginBottom: '0.25rem' }}>
                <div style={{ width: `${percentage}%`, height: '100%', background: userVotedThis ? 'linear-gradient(90deg, #10b981, #059669)' : 'linear-gradient(90deg, #6366f1, #8b5cf6)', borderRadius: 5, transition: 'width 0.4s ease' }} />
              </div>
              <div style={{ fontSize: '0.78rem', color: 'rgba(156,163,175,0.9)', fontStyle: 'italic' }}>
                👥 Voted by: <strong style={{ color: 'inherit', fontStyle: 'normal' }}>{voterNames}</strong>
              </div>
            </div>
          );
        })}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', fontSize: '0.85rem', opacity: 0.8 }}>
          <span>Total votes: {totalVotes}</span>
          {onClose && <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#6366f1', cursor: 'pointer', fontWeight: 600 }}>Close</button>}
        </div>
      </div>
    );
  }

  return (
    <div className="poll-container" style={{ background: 'rgba(99,102,241,0.06)', borderRadius: 12, padding: '1rem', border: '1px solid rgba(99,102,241,0.3)', color: 'inherit' }}>
      <div className="poll-header" style={{ marginBottom: '0.75rem' }}>
        <div className="poll-question" style={{ fontWeight: 700, fontSize: '1.05rem', color: 'inherit' }}>📊 {poll.question}</div>
        {poll.expiresAt && (
          <div className="poll-expires" style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: '2px' }}>
            Expires: {new Date(poll.expiresAt).toLocaleString()}
          </div>
        )}
      </div>
      <div className="poll-options" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
        {poll.options.map((opt, idx) => (
          <label key={idx} className={`poll-option ${selectedOption === idx ? 'selected' : ''}`} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            padding: '0.6rem 0.85rem',
            background: selectedOption === idx ? 'rgba(99,102,241,0.2)' : 'rgba(128,128,128,0.1)',
            border: selectedOption === idx ? '2px solid #6366f1' : '1px solid rgba(128,128,128,0.2)',
            borderRadius: 8,
            cursor: 'pointer',
            fontSize: '0.95rem',
            fontWeight: 500,
            color: 'inherit',
            transition: 'all 0.15s ease'
          }}>
            <input
              type="radio"
              name={`poll-${poll._id}`}
              value={idx}
              checked={selectedOption === idx}
              onChange={() => setSelectedOption(idx)}
              style={{ width: '18px', height: '18px', accentColor: '#6366f1', cursor: 'pointer' }}
            />
            <span>{opt.text}</span>
          </label>
        ))}
      </div>
      {error && <div style={{ color: '#ef4444', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 600 }}>{error}</div>}
      <div className="poll-actions" style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          onClick={handleVote}
          disabled={selectedOption === null || voting}
          style={{
            background: selectedOption === null ? 'rgba(99,102,241,0.4)' : '#6366f1',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            padding: '0.5rem 1.2rem',
            cursor: selectedOption === null ? 'not-allowed' : 'pointer',
            fontSize: '0.9rem',
            fontWeight: 700,
            transition: 'all 0.15s ease'
          }}
        >
          {voting ? 'Submitting...' : 'Vote'}
        </button>
        <button
          onClick={() => setShowResults(true)}
          style={{ background: 'transparent', border: '1px solid rgba(128,128,128,0.3)', borderRadius: 8, padding: '0.5rem 1rem', cursor: 'pointer', color: 'inherit', fontSize: '0.9rem', fontWeight: 500 }}
        >
          View Results
        </button>
        {onClose && (
          <button
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: '0.875rem', marginLeft: 'auto' }}
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
}

export default Poll;
