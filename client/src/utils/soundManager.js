let audioCtx = null;
let soundEnabled = true;

const getCtx = () => {
  if (!audioCtx) {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    } catch (e) {
      return null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

const beep = (frequency, duration, type = 'sine', volume = 0.25, delay = 0) => {
  const ctx = getCtx();
  if (!ctx || !soundEnabled) return;

  try {
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + delay);

    gainNode.gain.setValueAtTime(0, ctx.currentTime + delay);
    gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + delay + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);

    oscillator.start(ctx.currentTime + delay);
    oscillator.stop(ctx.currentTime + delay + duration);
  } catch (e) {}
};

const SOUNDS = {
  'default.mp3': () => {
    beep(880, 0.12, 'sine', 0.2);
    beep(1100, 0.12, 'sine', 0.2, 0.1);
  },
  'chime.mp3': () => {
    beep(1174, 0.2, 'sine', 0.25);
    beep(1318, 0.2, 'sine', 0.22, 0.15);
    beep(1568, 0.35, 'sine', 0.28, 0.3);
  },
  'bell.mp3': () => {
    beep(1760, 0.05, 'triangle', 0.35);
    beep(1760, 0.45, 'sine', 0.15, 0.05);
  },
  'soft.mp3': () => {
    beep(520, 0.15, 'sine', 0.2);
    beep(650, 0.25, 'sine', 0.18, 0.1);
  },
  'crystal.mp3': () => {
    beep(2093, 0.06, 'triangle', 0.3);
    beep(2093, 0.35, 'sine', 0.12, 0.06);
  },
  'join': () => {
    beep(660, 0.1, 'sine', 0.15);
    beep(880, 0.15, 'sine', 0.15, 0.1);
  },
  'leave': () => {
    beep(880, 0.1, 'sine', 0.15);
    beep(660, 0.15, 'sine', 0.15, 0.1);
  },
  'error': () => {
    beep(300, 0.15, 'sawtooth', 0.2);
    beep(250, 0.2, 'sawtooth', 0.15, 0.15);
  },
};

if (typeof window !== 'undefined') {
  window.addEventListener('click', () => getCtx(), { once: true });
  window.addEventListener('keydown', () => getCtx(), { once: true });
}

export const playSound = (soundKey = 'default.mp3') => {
  if (!soundEnabled) return;
  const activeSound = localStorage.getItem('selectedSound') || 'default.mp3';
  try {
    let fn;
    if (soundKey === 'error') {
      fn = SOUNDS['error'];
    } else {
      fn = SOUNDS[activeSound] || SOUNDS[soundKey] || SOUNDS['default.mp3'];
    }
    if (fn) fn();
  } catch (e) {}
};

export const setSoundEnabled = (enabled) => {
  soundEnabled = enabled;
};

export const isSoundEnabled = () => soundEnabled;

export const preloadSounds = () => {
  getCtx();
};

export const getAvailableSounds = () => [
  { name: 'Default', file: 'default.mp3' },
  { name: 'Chime', file: 'chime.mp3' },
  { name: 'Bell', file: 'bell.mp3' },
  { name: 'Soft', file: 'soft.mp3' },
  { name: 'Crystal', file: 'crystal.mp3' },
];

export const initAudio = () => {
  getCtx();
};

export default { playSound, preloadSounds, getAvailableSounds, initAudio, setSoundEnabled, isSoundEnabled };
