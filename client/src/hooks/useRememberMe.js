import { useState, useEffect } from "react";

export function useRememberMe(key, initialValue) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return saved;
      }
    }
    return initialValue;
  });

  const remember = (newValue) => {
    setValue(newValue);
    localStorage.setItem(key, JSON.stringify(newValue));
  };

  const forget = () => {
    setValue(initialValue);
    localStorage.removeItem(key);
  };

  return [value, remember, forget];
}
