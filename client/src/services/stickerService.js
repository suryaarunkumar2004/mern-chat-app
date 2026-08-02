import axios from 'axios';

export const getStickerUrl = (sticker) => {
  if (!sticker) return null;
  
  if (sticker.url) return sticker.url;
  
  if (sticker.filePath) {
    return `http://localhost:5001${sticker.filePath}`;
  }
  
  return null;
};

export const getStickerDisplay = (sticker) => {
  const url = getStickerUrl(sticker);
  return { url, hasImage: !!url };
};

export const preloadStickerImages = (stickers) => {
  stickers.forEach(sticker => {
    const url = getStickerUrl(sticker);
    if (url) {
      const img = new Image();
      img.src = url;
    }
  });
};

export const uploadSticker = async (file, data, onProgress) => {
  const formData = new FormData();
  formData.append('sticker', file);
  formData.append('name', data.name || 'Unnamed');
  formData.append('emoji', data.emoji || '😊');
  formData.append('packName', data.packName || 'Default');

  const token = localStorage.getItem('accessToken');
  
  return axios.post('http://localhost:5001/api/stickers', formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percentCompleted);
      }
    },
  });
};
