import React, { useState, useEffect } from 'react';

function InAppNotification({ notifications, onDismiss, onAction }) {
  return (
    <div className="inapp-notification-container">
      {notifications.map((notif, index) => (
        <div 
          key={notif.id || index} 
          className={`inapp-notification ${notif.type || 'info'} ${notif.visible !== false ? 'visible' : 'hidden'}`}
          onClick={() => onDismiss(notif.id)}
        >
          <div className="notification-icon">
            {notif.icon || '💬'}
          </div>
          <div className="notification-content">
            <div className="notification-title">{notif.title}</div>
            <div className="notification-body">{notif.body}</div>
          </div>
          {notif.action && (
            <button 
              className="notification-action"
              onClick={(e) => {
                e.stopPropagation();
                onAction(notif.id);
              }}
            >
              {notif.actionLabel || 'View'}
            </button>
          )}
          <button className="notification-dismiss" onClick={(e) => {
            e.stopPropagation();
            onDismiss(notif.id);
          }}>×</button>
        </div>
      ))}
    </div>
  );
}

export default InAppNotification;
