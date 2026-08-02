import React, { useState, useEffect } from 'react';
import axios from 'axios';

function DeviceManager({ onClose }) {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.get('http://localhost:5001/api/devices', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDevices(response.data);
    } catch (err) {
      console.error('Failed to fetch devices:', err);
    } finally {
      setLoading(false);
    }
  };

  const trustDevice = async (deviceId) => {
    try {
      const token = localStorage.getItem('accessToken');
      await axios.post(`http://localhost:5001/api/devices/${deviceId}/trust`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchDevices();
    } catch (err) {
      alert('Failed to trust device');
    }
  };

  const removeDevice = async (deviceId) => {
    if (!confirm('Remove this device?')) return;
    try {
      const token = localStorage.getItem('accessToken');
      await axios.delete(`http://localhost:5001/api/devices/${deviceId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchDevices();
    } catch (err) {
      alert('Failed to remove device');
    }
  };

  const getDeviceIcon = (type) => {
    const icons = {
      desktop: '💻',
      mobile: '📱',
      tablet: '📋',
      unknown: '❓'
    };
    return icons[type] || '💻';
  };

  return (
    <div className="device-overlay" onClick={onClose}>
      <div className="device-modal" onClick={(e) => e.stopPropagation()}>
        <div className="device-header">
          <h3>🔐 Device Management</h3>
          <button className="device-close" onClick={onClose}>×</button>
        </div>

        <div className="device-list">
          {loading ? (
            <div className="device-loading">Loading...</div>
          ) : devices.length === 0 ? (
            <div className="device-empty">
              <span>📱</span>
              <p>No devices found</p>
            </div>
          ) : (
            devices.map(device => (
              <div key={device.deviceId} className="device-item">
                <div className="device-info">
                  <span className="device-icon">{getDeviceIcon(device.deviceType)}</span>
                  <div className="device-details">
                    <div className="device-name">
                      {device.deviceName}
                      {device.isCurrent && <span className="device-current"> (Current)</span>}
                      {device.isTrusted && <span className="device-trusted">✅ Trusted</span>}
                    </div>
                    <div className="device-meta">
                      <span>{device.browser}</span>
                      <span>{device.os}</span>
                      <span className="device-last">{new Date(device.lastActive).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                <div className="device-actions">
                  {!device.isTrusted && (
                    <button onClick={() => trustDevice(device.deviceId)} className="device-trust-btn">
                      Trust
                    </button>
                  )}
                  {!device.isCurrent && (
                    <button onClick={() => removeDevice(device.deviceId)} className="device-remove-btn">
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default DeviceManager;
