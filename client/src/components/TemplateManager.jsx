import React, { useState, useEffect } from 'react';
import axios from 'axios';

function TemplateManager({ onSelect, onClose }) {
  const [templates, setTemplates] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newTemplate, setNewTemplate] = useState({ name: '', content: '', category: 'custom' });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.get('http://localhost:5001/api/templates', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTemplates(response.data);
    } catch (err) {
      console.error('Failed to fetch templates:', err);
    } finally {
      setLoading(false);
    }
  };

  const createTemplate = async () => {
    if (!newTemplate.name || !newTemplate.content) {
      alert('Name and content required');
      return;
    }
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.post('http://localhost:5001/api/templates', newTemplate, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTemplates([response.data.template, ...templates]);
      setShowCreate(false);
      setNewTemplate({ name: '', content: '', category: 'custom' });
    } catch (err) {
      alert('Failed to create template');
    }
  };

  const useTemplate = async (template) => {
    try {
      const token = localStorage.getItem('accessToken');
      await axios.post(`http://localhost:5001/api/templates/${template._id}/use`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onSelect(template.content);
    } catch (err) {
      console.error('Failed to use template:', err);
    }
  };

  const deleteTemplate = async (id) => {
    if (!confirm('Delete this template?')) return;
    try {
      const token = localStorage.getItem('accessToken');
      await axios.delete(`http://localhost:5001/api/templates/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTemplates(templates.filter(t => t._id !== id));
    } catch (err) {
      alert('Failed to delete template');
    }
  };

  const filteredTemplates = templates.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="template-overlay" onClick={onClose}>
      <div className="template-modal" onClick={(e) => e.stopPropagation()}>
        <div className="template-header">
          <h3>📝 Message Templates</h3>
          <div>
            <button className="template-create-btn" onClick={() => setShowCreate(!showCreate)}>
              {showCreate ? '✕' : '+ New'}
            </button>
            <button className="template-close" onClick={onClose}>×</button>
          </div>
        </div>

        {showCreate && (
          <div className="template-create-form">
            <input
              type="text"
              placeholder="Template name..."
              value={newTemplate.name}
              onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
            />
            <textarea
              placeholder="Template content..."
              value={newTemplate.content}
              onChange={(e) => setNewTemplate({ ...newTemplate, content: e.target.value })}
              rows="3"
            />
            <select
              value={newTemplate.category}
              onChange={(e) => setNewTemplate({ ...newTemplate, category: e.target.value })}
            >
              <option value="work">Work</option>
              <option value="personal">Personal</option>
              <option value="fun">Fun</option>
              <option value="custom">Custom</option>
            </select>
            <button onClick={createTemplate} className="template-save-btn">Save Template</button>
          </div>
        )}

        <div className="template-search">
          <input
            type="text"
            placeholder="Search templates..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="template-list">
          {loading ? (
            <div className="template-loading">Loading...</div>
          ) : filteredTemplates.length === 0 ? (
            <div className="template-empty">
              <span>📝</span>
              <p>No templates yet</p>
              <p className="template-empty-sub">Create your first template</p>
            </div>
          ) : (
            filteredTemplates.map((template) => (
              <div key={template._id} className="template-item">
                <div className="template-info">
                  <div className="template-name">{template.name}</div>
                  <div className="template-content">{template.content}</div>
                  <div className="template-meta">
                    <span className="template-category">{template.category}</span>
                    <span className="template-usage">Used {template.usageCount || 0}x</span>
                  </div>
                </div>
                <div className="template-actions">
                  <button onClick={() => useTemplate(template)} className="template-use-btn">Use</button>
                  {template.creator === localStorage.getItem('username') && (
                    <button onClick={() => deleteTemplate(template._id)} className="template-delete-btn">🗑️</button>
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

export default TemplateManager;
