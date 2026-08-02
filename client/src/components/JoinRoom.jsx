import React, { useState } from "react";

const DEFAULT_ROOMS = [
  "General Lounge",
  "Team Announcements",
  "Project Discussion",
  "Ideas & Brainstorming",
];

function JoinRoom({ onJoin, defaultUsername }) {
  const [username, setUsername] = useState(defaultUsername || "");
  const [selectedRoom, setSelectedRoom] = useState("General Lounge");
  const [customRoom, setCustomRoom] = useState("");
  const [isCustom, setIsCustom] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalRoom = isCustom ? customRoom.trim() : selectedRoom;
    if (username.trim() && finalRoom) {
      onJoin(username.trim(), finalRoom);
    }
  };

  const handleSelectChange = (e) => {
    const val = e.target.value;
    if (val === "CUSTOM_NEW") {
      setIsCustom(true);
    } else {
      setIsCustom(false);
      setSelectedRoom(val);
    }
  };

  return (
    <div className="login-container">
      <form className="login-box" onSubmit={handleSubmit}>
        <h2>NexusChat</h2>
        <p className="login-subtitle">Connect and chat in real-time</p>
        
        <div className="form-group">
          <label className="input-label">Display Name</label>
          <input
            type="text"
            placeholder="Enter your name..."
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="input-label">Select Channel</label>
          <select
            className="room-select"
            value={isCustom ? "CUSTOM_NEW" : selectedRoom}
            onChange={handleSelectChange}
          >
            {DEFAULT_ROOMS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
            <option value="CUSTOM_NEW">+ Create Custom Channel...</option>
          </select>
        </div>

        {isCustom && (
          <div className="form-group">
            <label className="input-label">New Channel Name</label>
            <input
              type="text"
              placeholder="e.g. Design Studio..."
              value={customRoom}
              onChange={(e) => setCustomRoom(e.target.value)}
              required
            />
          </div>
        )}

        <button type="submit">Join Chat</button>
      </form>
    </div>
  );
}

export default JoinRoom;
