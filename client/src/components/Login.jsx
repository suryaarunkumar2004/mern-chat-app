import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

function Login({ onLogin, onSwitchToRegister, onSwitchToForgotPassword }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/login', {
        email: formData.email,
        password: formData.password,
        rememberMe: formData.rememberMe,
      });
      
      const { accessToken, refreshToken, rememberToken, user } = response.data;
      
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      if (rememberToken) {
        localStorage.setItem('rememberToken', rememberToken);
        localStorage.setItem('rememberMe', 'true');
      }
      localStorage.setItem('user', JSON.stringify(user));
      
      toast.success('Welcome back!');
      onLogin(user);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-bg-decoration">
        <div className="auth-circle auth-circle-1"></div>
        <div className="auth-circle auth-circle-2"></div>
        <div className="auth-circle auth-circle-3"></div>
      </div>

      <div className="auth-box premium-login">
        <div className="auth-brand">
          <div className="auth-logo">💬</div>
          <h1>NexusChat</h1>
          <p className="auth-subtitle">Welcome back! Login to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group floating-label">
            <input
              type="email"
              name="email"
              id="email"
              placeholder=" "
              value={formData.email}
              onChange={handleChange}
              required
              className="auth-input premium-input"
            />
            <label htmlFor="email" className="floating-label-text">Email Address</label>
          </div>

          <div className="form-group floating-label">
            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                id="password"
                placeholder=" "
                value={formData.password}
                onChange={handleChange}
                required
                className="auth-input premium-input"
                minLength={6}
              />
              <label htmlFor="password" className="floating-label-text">Password</label>
              <button
                type="button"
                className="password-toggle premium-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          <div className="auth-options premium-options">
            <label className="remember-me premium-checkbox">
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleChange}
              />
              <span className="checkmark"></span>
              Remember Me
            </label>
            <button 
              type="button" 
              className="forgot-password-link premium-link"
              onClick={onSwitchToForgotPassword}
            >
              Forgot Password?
            </button>
          </div>

          {error && <div className="auth-error premium-error">{error}</div>}

          <button type="submit" className="auth-submit-btn premium-btn" disabled={loading}>
            {loading ? <span className="loading-spinner"></span> : 'Login'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account?{' '}
            <span className="auth-link premium-link" onClick={onSwitchToRegister}>
              Sign Up
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
