import React, { useState } from 'react';

function MessageScheduler({ onSchedule, onClose }) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  const handleSchedule = () => {
    if (date && time) {
      const scheduledAt = new Date(`${date}T${time}`);
      if (scheduledAt > new Date()) {
        onSchedule(scheduledAt);
        onClose();
      } else {
        alert('Please select a future time.');
      }
    }
  };

  return (
    <div className="scheduler-overlay" onClick={onClose}>
      <div className="scheduler-modal" onClick={(e) => e.stopPropagation()}>
        <div className="scheduler-header">
          <h4>⏰ Schedule Message</h4>
          <button className="scheduler-close" onClick={onClose}>×</button>
        </div>
        <div className="scheduler-form">
          <label>Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
          />
          <label>Time</label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
          <button 
            className="schedule-btn"
            onClick={handleSchedule}
            disabled={!date || !time}
          >
            Schedule Message
          </button>
        </div>
      </div>
    </div>
  );
}

export default MessageScheduler;
