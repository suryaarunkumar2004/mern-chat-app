import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function AuthSuccess({ onLogin }) {
  const navigate = useNavigate();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    
    if (token) {
      localStorage.setItem('accessToken', token);
      
      fetch('http://localhost:5001/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          localStorage.setItem('user', JSON.stringify(data.user));
          onLogin(data.user);
          navigate('/');
        }
      })
      .catch(() => {
        navigate('/login?error=auth');
      });
    } else {
      navigate('/login?error=no-token');
    }
  }, [onLogin, navigate]);

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-success premium-success">
          <div className="success-icon">⏳</div>
          <h2>Authenticating...</h2>
          <p>Please wait while we log you in.</p>
          <div className="loading-spinner" style={{ margin: '20px auto' }}></div>
        </div>
      </div>
    </div>
  );
}

export default AuthSuccess;
