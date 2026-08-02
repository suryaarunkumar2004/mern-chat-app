import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { getStickerUrl, preloadStickerImages, uploadSticker } from '../services/stickerService';

function StickerPicker({ onSelect, onClose }) {
  const [stickers, setStickers] = useState([]);
  const [packs, setPacks] = useState([]);
  const [selectedPack, setSelectedPack] = useState('All');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showUpload, setShowUpload] = useState(false);
  const [newSticker, setNewSticker] = useState({ name: '', emoji: '😊', packName: 'Default' });
  const [imageErrors, setImageErrors] = useState({});
  const [loadedImages, setLoadedImages] = useState({});
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchStickers();
    fetchPacks();
  }, []);

  const fetchStickers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.get('http://localhost:5001/api/stickers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const stickerData = response.data;
      setStickers(stickerData);
      
      preloadStickerImages(stickerData);
      
      stickerData.forEach(s => {
        const url = getStickerUrl(s);
        if (url) {
          const img = new Image();
          img.onload = () => setLoadedImages(prev => ({ ...prev, [s._id]: true }));
          img.onerror = () => setImageErrors(prev => ({ ...prev, [s._id]: true }));
          img.src = url;
        }
      });
    } catch (err) {
      console.error('Failed to fetch stickers:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPacks = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.get('http://localhost:5001/api/stickers/packs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPacks(['All', ...response.data]);
    } catch (err) {
      console.error('Failed to fetch packs:', err);
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Sticker image must be under 2MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('Only image files are allowed');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const response = await uploadSticker(file, newSticker, setUploadProgress);
      
      if (response.data.success) {
        const newStickerData = response.data.sticker;
        const url = getStickerUrl(newStickerData);
        
        setStickers([{ ...newStickerData, url }, ...stickers]);
        setShowUpload(false);
        setNewSticker({ name: '', emoji: '😊', packName: 'Default' });
        fetchPacks();
        alert('✅ Sticker created successfully!');
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create sticker');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = null;
    }
  };

  const useSticker = async (sticker) => {
    try {
      const token = localStorage.getItem('accessToken');
      await axios.post(`http://localhost:5001/api/stickers/${sticker._id}/use`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setStickers(prev => prev.map(s => 
        s._id === sticker._id ? { ...s, usageCount: (s.usageCount || 0) + 1 } : s
      ));
      
      onSelect(sticker);
    } catch (err) {
      console.error('Failed to use sticker:', err);
    }
  };

  const getImageUrl = (sticker) => {
    return getStickerUrl(sticker);
  };

  const filteredStickers = stickers.filter(s => {
    const matchesPack = selectedPack === 'All' || s.packName === selectedPack;
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
                          s.emoji.includes(search);
    return matchesPack && matchesSearch;
  });

  return (
    <div className="sticker-picker-overlay" onClick={onClose}>
      <div className="sticker-picker" onClick={(e) => e.stopPropagation()}>
        <div className="sticker-header">
          <h3>😊 Stickers</h3>
          <div>
            <button 
              className="sticker-upload-btn" 
              onClick={() => setShowUpload(!showUpload)}
            >
              {showUpload ? '✕' : '+ Add'}
            </button>
            <button className="sticker-close" onClick={onClose}>×</button>
          </div>
        </div>

        {showUpload && (
          <div className="sticker-upload-form">
            <div className="sticker-upload-drop" onClick={() => fileInputRef.current?.click()}>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept="image/*"
                style={{ display: 'none' }}
              />
              <div className="sticker-upload-icon">📤</div>
              <p>Click to upload sticker image</p>
              <p className="sticker-upload-sub">PNG, JPG, GIF, WebP (Max 2MB)</p>
            </div>
            
            {uploading && (
              <div className="sticker-upload-progress">
                <div className="sticker-progress-bar">
                  <div className="sticker-progress-fill" style={{ width: `${uploadProgress}%` }} />
                </div>
                <span className="sticker-progress-text">{uploadProgress}%</span>
              </div>
            )}

            <div className="sticker-upload-fields">
              <input
                type="text"
                placeholder="Sticker name..."
                value={newSticker.name}
                onChange={(e) => setNewSticker({ ...newSticker, name: e.target.value })}
              />
              <input
                type="text"
                placeholder="Emoji..."
                value={newSticker.emoji}
                onChange={(e) => setNewSticker({ ...newSticker, emoji: e.target.value })}
                maxLength="2"
              />
              <input
                type="text"
                placeholder="Pack name..."
                value={newSticker.packName}
                onChange={(e) => setNewSticker({ ...newSticker, packName: e.target.value })}
              />
            </div>
          </div>
        )}

        <div className="sticker-search">
          <input
            type="text"
            placeholder="Search stickers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="sticker-packs">
          {packs.map(pack => (
            <button
              key={pack}
              className={`pack-btn ${selectedPack === pack ? 'active' : ''}`}
              onClick={() => setSelectedPack(pack)}
            >
              {pack}
            </button>
          ))}
        </div>

        <div className="sticker-grid">
          {loading ? (
            <div className="sticker-loading">
              <div className="sticker-loading-spinner"></div>
              <p>Loading stickers...</p>
            </div>
          ) : filteredStickers.length === 0 ? (
            <div className="sticker-empty">
              <span>😔</span>
              <p>No stickers found</p>
              <p className="sticker-empty-sub">Create your first sticker!</p>
            </div>
          ) : (
            filteredStickers.map(sticker => {
              const imageUrl = getImageUrl(sticker);
              const hasError = imageErrors[sticker._id];
              const isLoaded = loadedImages[sticker._id];
              const showImage = sticker.fileType !== 'emoji' && imageUrl && !hasError && sticker.filePath !== 'emoji';
              
              return (
                <div
                  key={sticker._id}
                  className={`sticker-item ${isLoaded ? 'loaded' : ''}`}
                  onClick={() => useSticker(sticker)}
                  title={sticker.name}
                >
                  {showImage ? (
                    <>
                      <img 
                        src={imageUrl} 
                        alt={sticker.name} 
                        className="sticker-image"
                        onLoad={() => setLoadedImages(prev => ({ ...prev, [sticker._id]: true }))}
                        onError={() => setImageErrors(prev => ({ ...prev, [sticker._id]: true }))}
                        loading="lazy"
                      />
                      {!isLoaded && <div className="sticker-image-placeholder">⏳</div>}
                    </>
                  ) : (
                    <span className="sticker-emoji-big">{sticker.emoji || '😊'}</span>
                  )}
                  <span className="sticker-name">{sticker.name}</span>
                  <span className="sticker-usage">⭐ {sticker.usageCount || 0}</span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default StickerPicker;
