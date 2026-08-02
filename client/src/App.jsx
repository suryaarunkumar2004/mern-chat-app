import React, { useState, useEffect } from 'react';
import ChatRoom from './components/ChatRoom';
import Login from './components/Login';
import Register from './components/Register';
import AdminPanel from './components/AdminPanel';
import GroupList from './components/GroupList';
import UserProfile from './components/UserProfile';
import NotificationSettings from './components/NotificationSettings';
import PrivacySettings from './components/PrivacySettings';
import { Toaster } from 'react-hot-toast';
import { initAnalytics } from './utils/analytics';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState('');
  const [authPage, setAuthPage] = useState('login');

  const [activeView, setActiveView] = useState('chat');

  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showUserProfile, setShowUserProfile] = useState(false);
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);
  const [showPrivacySettings, setShowPrivacySettings] = useState(false);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    const isRemembered = localStorage.getItem('rememberMe') === 'true';
    const savedToken = localStorage.getItem('accessToken');
    const savedUser = localStorage.getItem('user');

    if (isRemembered && savedToken && savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        setUsername(userData.username);
      } catch (e) {
        handleLogout();
      }
    } else {
      handleLogout();
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    setUsername(userData.username);
    setActiveView('chat');
  };

  const handleRegister = (userData) => {
    setUser(userData);
    setUsername(userData.username);
    setActiveView('chat');
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('rememberMe');
    setUser(null);
    setUsername('');
    setAuthPage('login');
    setActiveView('chat');
  };

  if (!user) {
    return (
      <div className="app-container">
        <Toaster position="top-center" />
        {authPage === 'login' && (
          <Login
            onLogin={handleLogin}
            onSwitchToRegister={() => setAuthPage('register')}
          />
        )}
        {authPage === 'register' && (
          <Register
            onRegister={handleRegister}
            onSwitchToLogin={() => setAuthPage('login')}
          />
        )}
      </div>
    );
  }

  return (
    <div className="app-container">
      <Toaster position="top-center" />

      {activeView === 'chat' && (
        <ChatRoom
          username={username}
          room="General Lounge"
          user={user}
          onLogout={handleLogout}
          onShowGroups={() => setActiveView('groups')}
          onShowAdmin={() => {
            if (user?.role === 'admin') {
              setShowAdminPanel(true);
            } else {
              alert('🔒 Access Denied: Admin privileges required.');
            }
          }}
          onShowProfile={() => setShowUserProfile(true)}
          onShowNotifications={() => setShowNotificationSettings(true)}
          onShowPrivacy={() => setShowPrivacySettings(true)}
        />
      )}

      {activeView === 'groups' && (
        <GroupList username={username} onBackToChat={() => setActiveView('chat')} />
      )}

      {showAdminPanel && user?.role === 'admin' && (
        <AdminPanel onClose={() => setShowAdminPanel(false)} />
      )}

      {showUserProfile && (
        <UserProfile
          user={user}
          onClose={() => setShowUserProfile(false)}
          onUpdate={(updatedUser) => {
            setUser(updatedUser);
            setUsername(updatedUser.username);
          }}
        />
      )}

      {showNotificationSettings && (
        <NotificationSettings onClose={() => setShowNotificationSettings(false)} />
      )}

      {showPrivacySettings && (
        <PrivacySettings
          username={username}
          onClose={() => setShowPrivacySettings(false)}
        />
      )}
    </div>
  );
}

export default App;
