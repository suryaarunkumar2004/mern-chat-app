import React, { useState } from "react";

function SearchBar({ onSearch, onClose }) {
  const [query, setQuery] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <div className="search-bar-overlay">
      <div className="search-bar-modal">
        <div className="search-bar-header">
          <h4>🔍 Search Messages</h4>
          <button className="search-close-btn" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Type to search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          <button type="submit">Search</button>
        </form>
      </div>
    </div>
  );
}

export default SearchBar;
