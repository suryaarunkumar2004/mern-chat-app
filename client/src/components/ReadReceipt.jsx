import React from "react";

function ReadReceipt({ message, currentUser }) {
  const readBy = message.readBy || [];
  const isRead = readBy.some(r => r.username === currentUser);

  if (!isRead && readBy.length === 0) {
    return <span className="read-status sent">✓</span>;
  }

  if (isRead) {
    return <span className="read-status read">✓✓</span>;
  }

  return <span className="read-status delivered">✓</span>;
}

export default ReadReceipt;
