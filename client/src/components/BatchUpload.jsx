import React, { useState, useRef } from 'react';

function BatchUpload({ onUpload, onClose }) {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({});
  const fileInputRef = useRef(null);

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
        setProgress(prev => ({ ...prev, [i]: 0 }));
        const response = await fetch('http://localhost:5001/api/upload/file', {
          method: 'POST',
          body: formData,
        });
        const data = await response.json();
        
        if (data.success) {
          onUpload(data.file);
          setProgress(prev => ({ ...prev, [i]: 100 }));
        }
      } catch (err) {
        setProgress(prev => ({ ...prev, [i]: -1 }));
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
    <div className="batch-upload-overlay" onClick={onClose}>
      <div className="batch-upload-modal" onClick={(e) => e.stopPropagation()}>
        <div className="batch-upload-header">
          <h3>📤 Upload Multiple Files</h3>
          <button className="batch-upload-close" onClick={onClose}>×</button>
        </div>

        <div className="batch-upload-dropzone" onClick={() => fileInputRef.current?.click()}>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            multiple
            style={{ display: 'none' }}
          />
          <div className="dropzone-content">
            <span className="dropzone-icon">📁</span>
            <p>Click to select files</p>
            <p className="dropzone-sub">or drag and drop</p>
          </div>
        </div>

        {files.length > 0 && (
          <div className="batch-file-list">
            {files.map((file, index) => (
              <div key={index} className="batch-file-item">
                <span className="batch-file-icon">{getFileIcon(file.name)}</span>
                <div className="batch-file-info">
                  <span className="batch-file-name">{file.name}</span>
                  <span className="batch-file-size">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
                {progress[index] !== undefined ? (
                  <div className="batch-file-progress">
                    <div 
                      className="batch-progress-bar"
                      style={{ 
                        width: `${progress[index] === -1 ? 100 : progress[index]}%`,
                        background: progress[index] === -1 ? '#ef4444' : '#22c55e'
                      }}
                    />
                    <span className="batch-progress-text">
                      {progress[index] === -1 ? '❌ Failed' : `${progress[index]}%`}
                    </span>
                  </div>
                ) : (
                  <button 
                    className="batch-remove-file"
                    onClick={() => removeFile(index)}
                    disabled={uploading}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="batch-upload-actions">
          <button 
            className="batch-upload-btn"
            onClick={handleUpload}
            disabled={files.length === 0 || uploading}
          >
            {uploading ? 'Uploading...' : `Upload ${files.length} Files`}
          </button>
          <button 
            className="batch-cancel-btn"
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

export default BatchUpload;
