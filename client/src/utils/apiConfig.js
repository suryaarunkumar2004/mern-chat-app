export const getApiBase = () => {
  if (typeof window === 'undefined') return 'http://localhost:5001';
  return window.location.origin.includes('localhost') ? 'http://localhost:5001' : '';
};

export const API_BASE = getApiBase();
export default API_BASE;
