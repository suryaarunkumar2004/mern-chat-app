import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

function Register({ onRegister, onSwitchToLogin }) {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    phoneNumber: '',
    dateOfBirth: '',
    gender: '',
    country: '',
    agreeToTerms: false,
    receiveUpdates: true,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const validateForm = () => {
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return false;
    }
    if (!formData.agreeToTerms) {
      setError('Please agree to the Terms of Service');
      return false;
    }
    if (formData.username.length < 3) {
      setError('Username must be at least 3 characters');
      return false;
    }
    if (!formData.email) {
      setError('Email is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) return;
    
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/register', {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        fullName: formData.fullName,
        phoneNumber: formData.phoneNumber,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        country: formData.country,
        receiveUpdates: formData.receiveUpdates,
      });

      toast.success('Account created successfully!');
      const { accessToken, refreshToken, user } = response.data;
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('user', JSON.stringify(user));
      
      setTimeout(() => {
        onRegister(user);
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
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

      <div className="auth-box premium-register">
        <div className="auth-brand">
          <div className="auth-logo">💬</div>
          <h1>Create Account</h1>
          <p className="auth-subtitle">Join NexusChat and start connecting</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-row premium-row">
            <div className="form-group floating-label">
              <input
                type="text"
                name="username"
                id="username"
                placeholder=" "
                value={formData.username}
                onChange={handleChange}
                required
                className="auth-input premium-input"
                minLength={3}
              />
              <label htmlFor="username" className="floating-label-text">Username *</label>
            </div>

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
              <label htmlFor="email" className="floating-label-text">Email Address *</label>
            </div>
          </div>

          <div className="form-row premium-row">
            <div className="form-group floating-label">
              <input
                type="text"
                name="fullName"
                id="fullName"
                placeholder=" "
                value={formData.fullName}
                onChange={handleChange}
                className="auth-input premium-input"
              />
              <label htmlFor="fullName" className="floating-label-text">Full Name</label>
            </div>

            <div className="form-group floating-label">
              <input
                type="tel"
                name="phoneNumber"
                id="phoneNumber"
                placeholder=" "
                value={formData.phoneNumber}
                onChange={handleChange}
                className="auth-input premium-input"
              />
              <label htmlFor="phoneNumber" className="floating-label-text">Phone Number</label>
            </div>
          </div>

          <div className="form-row premium-row">
            <div className="form-group floating-label">
              <input
                type="date"
                name="dateOfBirth"
                id="dateOfBirth"
                placeholder=" "
                value={formData.dateOfBirth}
                onChange={handleChange}
                className="auth-input premium-input"
              />
              <label htmlFor="dateOfBirth" className="floating-label-text">Date of Birth</label>
            </div>

            <div className="form-group floating-label">
              <select
                name="gender"
                id="gender"
                value={formData.gender}
                onChange={handleChange}
                className="auth-input premium-input premium-select"
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non-binary">Non-Binary</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
              </select>
              <label htmlFor="gender" className="floating-label-text">Gender</label>
            </div>
          </div>

          <div className="form-row premium-row">
            <div className="form-group floating-label">
              <select
                name="country"
                id="country"
                value={formData.country}
                onChange={handleChange}
                className="auth-input premium-input premium-select"
              >
                <option value="">Select Country</option>
                <option value="US">United States</option>
                <option value="UK">United Kingdom</option>
                <option value="CA">Canada</option>
                <option value="AU">Australia</option>
                <option value="IN">India</option>
                <option value="DE">Germany</option>
                <option value="FR">France</option>
                <option value="JP">Japan</option>
                <option value="BR">Brazil</option>
                <option value="AE">UAE</option>
              </select>
              <label htmlFor="country" className="floating-label-text">Country</label>
            </div>
          </div>

          <div className="form-row premium-row">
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
                  minLength={8}
                />
                <label htmlFor="password" className="floating-label-text">Password *</label>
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
              <div className="password-input-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  id="confirmPassword"
                  placeholder=" "
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="auth-input premium-input"
                />
                <label htmlFor="confirmPassword" className="floating-label-text">Confirm Password *</label>
                <button
                  type="button"
                  className="password-toggle premium-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>
          </div>

          <div className="form-group premium-checkbox-group">
            <label className="checkbox-label premium-checkbox-label">
              <input
                type="checkbox"
                name="agreeToTerms"
                checked={formData.agreeToTerms}
                onChange={handleChange}
                required
              />
              <span className="checkmark"></span>
              I agree to the Terms of Service and Privacy Policy
            </label>
          </div>

          <div className="form-group premium-checkbox-group">
            <label className="checkbox-label premium-checkbox-label">
              <input
                type="checkbox"
                name="receiveUpdates"
                checked={formData.receiveUpdates}
                onChange={handleChange}
              />
              <span className="checkmark"></span>
              I want to receive updates and newsletters
            </label>
          </div>

          {error && <div className="auth-error premium-error">{error}</div>}

          <button type="submit" className="auth-submit-btn premium-btn" disabled={loading}>
            {loading ? <span className="loading-spinner"></span> : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account?{' '}
            <span className="auth-link premium-link" onClick={onSwitchToLogin}>
              Login
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
