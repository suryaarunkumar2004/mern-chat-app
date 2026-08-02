import React, { useState, useRef } from 'react';

function DragDropUpload({ onUpload, onClose }) {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    setFiles(prev => [...prev, ...droppedFiles]);
  };

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(prev => [...prev, ...selectedFiles]);
    e.target.value = null;
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    setUploading(true);
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const formData = new FormData();
      formData.append('file', file);

      try {
        const response = await fetch('http://localhost:5001/api/upload/file', {
          method: 'POST',
          body: formData,
        });
        const data = await response.json();
        
        if (data.success) {
          onUpload(data.file);
          setProgress((i + 1) / files.length * 100);
        }
      } catch (err) {
        console.error('Upload error:', err);
      }
    }

    setUploading(false);
    setFiles([]);
    onClose();
  };

  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    const icons = {
      pdf: '📄',
      doc: '📄',
      docx: '📄',
      xls: '📊',
      xlsx: '📊',
      ppt: '📊',
      pptx: '📊',
      txt: '📝',
      zip: '📦',
      rar: '📦',
      jpg: '🖼️',
      jpeg: '🖼️',
      png: '🖼️',
      gif: '🖼️',
      webp: '🖼️',
      svg: '🖼️',
      mp4: '🎬',
      webm: '🎬',
      mp3: '🎵',
      wav: '🎵',
    };
    return icons[ext] || '📎';
  };

  return (
    <div className="dragdrop-overlay" onClick={onClose}>
      <div className="dragdrop-modal" onClick={(e) => e.stopPropagation()}>
        <div className="dragdrop-header">
          <h3>📤 Drag & Drop Upload</h3>
          <button className="dragdrop-close" onClick={onClose}>×</button>
        </div>

        <div
          className={`dragdrop-zone ${isDragging ? 'dragging' : ''}`}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            multiple
            style={{ display: 'none' }}
          />
          <div className="dragdrop-content">
            <span className="dragdrop-icon">📁</span>
            <p>Drop files here or click to browse</p>
            <p className="dragdrop-sub">Supports all file types (Max 10MB)</p>
          </div>
        </div>

        {files.length > 0 && (
          <div className="dragdrop-file-list">
            {files.map((file, index) => (
              <div key={index} className="dragdrop-file-item">
                <span className="dragdrop-file-icon">{getFileIcon(file.name)}</span>
                <div className="dragdrop-file-info">
                  <span className="dragdrop-file-name">{file.name}</span>
                  <span className="dragdrop-file-size">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
                <button
                  className="dragdrop-remove-file"
                  onClick={() => removeFile(index)}
                  disabled={uploading}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {uploading && (
          <div className="dragdrop-progress">
            <div className="dragdrop-progress-bar" style={{ width: `${progress}%` }} />
            <span>{Math.round(progress)}%</span>
          </div>
        )}

        <div className="dragdrop-actions">
          <button
            className="dragdrop-upload-btn"
            onClick={handleUpload}
            disabled={files.length === 0 || uploading}
          >
            {uploading ? 'Uploading...' : `Upload ${files.length} Files`}
          </button>
          <button
            className="dragdrop-cancel-btn"
            onClick={onClose}
            disabled={uploading}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default DragDropUpload;
