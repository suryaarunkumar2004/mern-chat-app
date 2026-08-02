import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

function ForgotPassword({ onBackToLogin }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await axios.post('http://localhost:5001/api/auth/send-otp', { 
        email, 
        type: 'password_reset' 
      });
      toast.success('OTP sent to your email!');
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await axios.post('http://localhost:5001/api/auth/verify-otp', { 
        email, 
        otp 
      });
      toast.success('OTP verified!');
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);

    try {
      await axios.post('http://localhost:5001/api/auth/reset-password', {
        token: otp,
        newPassword,
      });
      toast.success('Password reset successful!');
      setSuccess(true);
      setTimeout(() => onBackToLogin(), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-container">
        <div className="auth-box">
          <div className="auth-success premium-success">
            <div className="success-icon">✅</div>
            <h2>Password Reset!</h2>
            <p>Your password has been changed successfully.</p>
            <p>Redirecting to login...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-bg-decoration">
        <div className="auth-circle auth-circle-1"></div>
        <div className="auth-circle auth-circle-2"></div>
        <div className="auth-circle auth-circle-3"></div>
      </div>

      <div className="auth-box">
        <div className="auth-brand">
          <h1>🔐 Reset Password</h1>
          <p className="auth-subtitle">
            {step === 1 && 'Enter your email to receive OTP'}
            {step === 2 && 'Enter the OTP sent to your email'}
            {step === 3 && 'Create a new password'}
          </p>
        </div>

        {step === 1 && (
          <form onSubmit={handleSendOTP} className="auth-form">
            <div className="form-group floating-label">
              <input
                type="email"
                id="email"
                placeholder=" "
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="auth-input premium-input"
              />
              <label htmlFor="email" className="floating-label-text">Email Address</label>
            </div>
            {error && <div className="auth-error premium-error">{error}</div>}
            <button type="submit" className="auth-submit-btn premium-btn" disabled={loading}>
              {loading ? <span className="loading-spinner"></span> : 'Send OTP'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOTP} className="auth-form">
            <div className="form-group floating-label">
              <input
                type="text"
                id="otp"
                placeholder=" "
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
                required
                className="auth-input premium-input"
              />
              <label htmlFor="otp" className="floating-label-text">OTP Code</label>
            </div>
            {error && <div className="auth-error premium-error">{error}</div>}
            <button type="submit" className="auth-submit-btn premium-btn" disabled={loading}>
              {loading ? <span className="loading-spinner"></span> : 'Verify OTP'}
            </button>
            <button 
              type="button" 
              className="auth-secondary-btn"
              onClick={handleSendOTP}
            >
              Resend OTP
            </button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword} className="auth-form">
            <div className="form-group floating-label">
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="newPassword"
                  placeholder=" "
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="auth-input premium-input"
                  minLength={8}
                />
                <label htmlFor="newPassword" className="floating-label-text">New Password</label>
                <button
                  type="button"
                  className="password-toggle premium-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>
            <div className="form-group floating-label">
              <input
                type="password"
                id="confirmPassword"
                placeholder=" "
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="auth-input premium-input"
              />
              <label htmlFor="confirmPassword" className="floating-label-text">Confirm Password</label>
            </div>
            {error && <div className="auth-error premium-error">{error}</div>}
            <button type="submit" className="auth-submit-btn premium-btn" disabled={loading}>
              {loading ? <span className="loading-spinner"></span> : 'Reset Password'}
            </button>
          </form>
        )}

        <div className="auth-footer">
          <p>
            <span className="auth-link premium-link" onClick={onBackToLogin}>
              ← Back to Login
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
