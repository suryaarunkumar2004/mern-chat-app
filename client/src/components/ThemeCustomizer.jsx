import React, { useState } from 'react';

const THEMES = [
  { name: 'Default', primary: '#6366f1', secondary: '#8b5cf6', background: '#0a0a0f', surface: '#141424', text: '#e4e4e7' },
  { name: 'Ocean', primary: '#0ea5e9', secondary: '#06b6d4', background: '#0c4a6e', surface: '#0d5e82', text: '#e0f2fe' },
  { name: 'Forest', primary: '#22c55e', secondary: '#16a34a', background: '#052e16', surface: '#14532d', text: '#dcfce7' },
  { name: 'Sunset', primary: '#f97316', secondary: '#ef4444', background: '#1c0a00', surface: '#451a03', text: '#fed7aa' },
  { name: 'Purple', primary: '#a855f7', secondary: '#d946ef', background: '#0d0015', surface: '#2e1065', text: '#f3e8ff' },
  { name: 'Dark Blue', primary: '#3b82f6', secondary: '#1d4ed8', background: '#020617', surface: '#1e293b', text: '#e2e8f0' },
  { name: 'Gold', primary: '#fbbf24', secondary: '#d97706', background: '#1a0f00', surface: '#422b00', text: '#fef3c7' },
];

const LIGHT_THEMES = [
  { name: 'Light', primary: '#6366f1', secondary: '#8b5cf6', background: '#f8fafc', surface: '#ffffff', text: '#0f172a' },
  { name: 'Warm Light', primary: '#f97316', secondary: '#ef4444', background: '#fff7ed', surface: '#ffffff', text: '#431407' },
  { name: 'Cool Light', primary: '#0ea5e9', secondary: '#06b6d4', background: '#f0f9ff', surface: '#ffffff', text: '#0c4a6e' },
];

function ThemeCustomizer({ onClose, onApply }) {
  const [selectedTheme, setSelectedTheme] = useState('Default');
  const [tab, setTab] = useState('dark');
  const [customColors, setCustomColors] = useState({
    primary: '#6366f1',
    secondary: '#8b5cf6',
    background: '#0a0a0f',
    surface: '#141424',
    text: '#e4e4e7',
  });

  const applyTheme = (theme) => {
    const root = document.documentElement;
    root.style.setProperty('--primary', theme.primary);
    root.style.setProperty('--primary-color', theme.primary);
    root.style.setProperty('--secondary', theme.secondary);
    root.style.setProperty('--bg-main', theme.background);
    root.style.setProperty('--bg-color', theme.background);
    root.style.setProperty('--bg-surface', theme.surface || theme.background);
    root.style.setProperty('--text-main', theme.text);

    // Apply to actual elements for immediate effect
    document.body.style.background = theme.background;
    document.body.style.color = theme.text;

    // Store for persistence
    localStorage.setItem('customTheme', JSON.stringify(theme));

    setSelectedTheme(theme.name);
    onApply?.(theme);
  };

  const saveCustomTheme = () => {
    applyTheme({ name: 'Custom', ...customColors });
  };

  const allDarkThemes = THEMES;
  const allLightThemes = LIGHT_THEMES;
  const themes = tab === 'dark' ? allDarkThemes : allLightThemes;

  return (
    <div className="theme-customizer-overlay" onClick={onClose}>
      <div className="theme-customizer" onClick={(e) => e.stopPropagation()}>
        <div className="theme-header">
          <h3>🎨 Customize Theme</h3>
          <button className="theme-close" onClick={onClose}>×</button>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
          <button
            onClick={() => setTab('dark')}
            style={{ flex: 1, padding: '0.5rem', borderRadius: 8, border: 'none', cursor: 'pointer', background: tab === 'dark' ? '#6366f1' : 'rgba(255,255,255,0.08)', color: tab === 'dark' ? 'white' : 'inherit', fontWeight: tab === 'dark' ? 700 : 400 }}
          >🌙 Dark Themes</button>
          <button
            onClick={() => setTab('light')}
            style={{ flex: 1, padding: '0.5rem', borderRadius: 8, border: 'none', cursor: 'pointer', background: tab === 'light' ? '#6366f1' : 'rgba(255,255,255,0.08)', color: tab === 'light' ? 'white' : 'inherit', fontWeight: tab === 'light' ? 700 : 400 }}
          >☀️ Light Themes</button>
        </div>

        <div className="theme-presets">
          <h4>Preset Themes</h4>
          <div className="theme-grid">
            {themes.map((theme) => (
              <button
                key={theme.name}
                className={`theme-card ${selectedTheme === theme.name ? 'active' : ''}`}
                onClick={() => applyTheme(theme)}
              >
                <div className="theme-preview" style={{ background: theme.background, border: `2px solid ${theme.primary}` }}>
                  <div className="theme-color-bar" style={{ background: theme.primary }}></div>
                  <div className="theme-color-bar" style={{ background: theme.secondary }}></div>
                </div>
                <span className="theme-name">{theme.name}</span>
                {selectedTheme === theme.name && <span style={{ fontSize: '0.65rem', color: '#10b981' }}>✓ Active</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="theme-custom">
          <h4>Custom Colors</h4>
          <div className="color-pickers">
            <label>
              Primary Color
              <input type="color" value={customColors.primary} onChange={(e) => setCustomColors(prev => ({ ...prev, primary: e.target.value }))} />
            </label>
            <label>
              Secondary Color
              <input type="color" value={customColors.secondary} onChange={(e) => setCustomColors(prev => ({ ...prev, secondary: e.target.value }))} />
            </label>
            <label>
              Background Color
              <input type="color" value={customColors.background} onChange={(e) => setCustomColors(prev => ({ ...prev, background: e.target.value }))} />
            </label>
            <label>
              Surface Color
              <input type="color" value={customColors.surface} onChange={(e) => setCustomColors(prev => ({ ...prev, surface: e.target.value }))} />
            </label>
          </div>
          <button className="apply-custom-btn" onClick={saveCustomTheme}>
            Apply Custom Theme ✓
          </button>
        </div>

        <div style={{ marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between' }}>
          <button
            onClick={() => {
              const root = document.documentElement;
              root.removeAttribute('style');
              document.body.removeAttribute('style');
              localStorage.removeItem('customTheme');
              setSelectedTheme('Default');
            }}
            style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, padding: '0.4rem 0.8rem', cursor: 'pointer', color: 'inherit', fontSize: '0.875rem' }}
          >
            Reset to Default
          </button>
          <button onClick={onClose} style={{ background: '#6366f1', border: 'none', borderRadius: 8, padding: '0.4rem 1rem', cursor: 'pointer', color: 'white', fontWeight: 600 }}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default ThemeCustomizer;
