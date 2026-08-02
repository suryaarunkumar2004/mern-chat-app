const SOUND_FILES = {
  'default.mp3': 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3',
  'chime.mp3': 'https://assets.mixkit.co/active_storage/sfx/2003/2003-preview.mp3',
  'bell.mp3': 'https://assets.mixkit.co/active_storage/sfx/2062/2062-preview.mp3',
  'soft.mp3': 'https://assets.mixkit.co/active_storage/sfx/2004/2004-preview.mp3',
  'crystal.mp3': 'https://assets.mixkit.co/active_storage/sfx/2016/2016-preview.mp3',
};

let audioContext = null;

export const playNotificationSound = async (soundFile = 'default.mp3') => {
  try {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }
    
    const url = SOUND_FILES[soundFile] || SOUND_FILES['default.mp3'];
    
    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      
      const gainNode = audioContext.createGain();
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      
      source.connect(gainNode);
      gainNode.connect(audioContext.destination);
      source.start();
      
      return true;
    } catch (fetchError) {
      generateFallbackSound();
      return true;
    }
  } catch (error) {
    console.log('Notification sound error:', error);
    return false;
  }
};

const generateFallbackSound = () => {
  try {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    const notes = [
      { freq: 523.25, duration: 0.12 },
      { freq: 659.25, duration: 0.12 },
      { freq: 783.99, duration: 0.18 }
    ];

    notes.forEach((note, index) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(note.freq, audioContext.currentTime + index * 0.14);
      
      gainNode.gain.setValueAtTime(0.15, audioContext.currentTime + index * 0.14);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + index * 0.14 + note.duration);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.start(audioContext.currentTime + index * 0.14);
      oscillator.stop(audioContext.currentTime + index * 0.14 + note.duration);
    });
  } catch (e) {}
};

export const getUserNotificationSound = async () => {
  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch('http://localhost:5001/api/notifications/settings', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json();
    return data.settings?.sound || 'default.mp3';
  } catch (err) {
    return 'default.mp3';
  }
};
