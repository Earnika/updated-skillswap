import { useRef, useCallback } from 'react';

/**
 * Custom hook for throttling callbacks
 * @param {Function} callback - Function to throttle
 * @param {number} delay - Delay in milliseconds (default: 100ms)
 * @returns {Function} Throttled function
 */
export function useThrottle(callback, delay = 100) {
  const lastRan = useRef(Date.now());

  return useCallback(
    (...args) => {
      const now = Date.now();
      if (now - lastRan.current >= delay) {
        callback(...args);
        lastRan.current = now;
      }
    },
    [callback, delay]
  );
}

/**
 * Throttle function for callbacks
 * @param {Function} func - Function to throttle
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Throttled function
 */
export function throttle(func, delay = 100) {
  let lastRan = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastRan >= delay) {
      func.apply(this, args);
      lastRan = now;
    }
  };
}
