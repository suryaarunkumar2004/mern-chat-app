import React, { useState } from 'react';

function FilePreview({ file, onClose }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const getFileType = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    const types = {
      pdf: 'PDF Document',
      doc: 'Word Document',
      docx: 'Word Document',
      xls: 'Excel Spreadsheet',
      xlsx: 'Excel Spreadsheet',
      ppt: 'PowerPoint Presentation',
      pptx: 'PowerPoint Presentation',
      txt: 'Text File',
      zip: 'ZIP Archive',
      rar: 'RAR Archive',
      jpg: 'JPEG Image',
      jpeg: 'JPEG Image',
      png: 'PNG Image',
      gif: 'GIF Image',
      webp: 'WebP Image',
      svg: 'SVG Image',
      mp4: 'Video',
      webm: 'Video',
      mp3: 'Audio',
      wav: 'Audio',
    };
    return types[ext] || 'Unknown File';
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

  const isImage = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext);
  };

  const isVideo = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    return ['mp4', 'webm', 'ogg'].includes(ext);
  };

  const isAudio = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    return ['mp3', 'wav', 'ogg'].includes(ext);
  };

  const fileUrl = file.url?.startsWith('http') ? file.url : `http://localhost:5001${file.url}`;

  return (
    <div className="file-preview-overlay" onClick={onClose}>
      <div className="file-preview-modal" onClick={(e) => e.stopPropagation()}>
        <div className="file-preview-header">
          <div className="file-preview-icon">{getFileIcon(file.fileName)}</div>
          <div className="file-preview-info">
            <div className="file-preview-name">{file.fileName}</div>
            <div className="file-preview-type">{getFileType(file.fileName)}</div>
            <div className="file-preview-size">
              {file.fileSize ? `${(file.fileSize / 1024 / 1024).toFixed(2)} MB` : ''}
            </div>
          </div>
          <button className="file-preview-close" onClick={onClose}>×</button>
        </div>

        <div className="file-preview-content">
          {isImage(file.fileName) && (
            <div className="file-preview-image">
              <img 
                src={fileUrl} 
                alt={file.fileName} 
                onLoad={() => setLoading(false)}
                onError={() => setError(true)}
              />
            </div>
          )}
          
          {isVideo(file.fileName) && (
            <div className="file-preview-video">
              <video controls src={fileUrl} style={{ maxWidth: '100%', maxHeight: '400px' }} />
            </div>
          )}
          
          {isAudio(file.fileName) && (
            <div className="file-preview-audio">
              <audio controls src={fileUrl} style={{ width: '100%' }} />
            </div>
          )}
          
          {!isImage(file.fileName) && !isVideo(file.fileName) && !isAudio(file.fileName) && (
            <div className="file-preview-placeholder">
              <div className="file-preview-big-icon">{getFileIcon(file.fileName)}</div>
              <p>Preview not available</p>
              <button 
                className="file-download-btn"
                onClick={() => window.open(fileUrl, '_blank')}
              >
                Download File
              </button>
            </div>
          )}
        </div>

        <div className="file-preview-footer">
          <button className="file-preview-download" onClick={() => window.open(fileUrl, '_blank')}>
            ⬇️ Download
          </button>
        </div>
      </div>
    </div>
  );
}

export default FilePreview;
