import { useEffect, useState, useRef, useCallback } from 'react';
import {
  trapFocus,
  announceToScreenReader,
  prefersReducedMotion,
  prefersDarkMode,
  prefersHighContrast,
  focusManagement,
} from '../utils/accessibility';

/**
 * Hook for focus trap (modals, dropdowns)
 * @param {boolean} isActive - Whether focus trap is active
 * @returns {Object} Ref for container element
 */
export const useFocusTrap = (isActive) => {
  const containerRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isActive || !containerRef.current) return;

    // Store current focus
    previousFocusRef.current = focusManagement.storeFocus();

    // Trap focus
    const cleanup = trapFocus(containerRef.current);

    return () => {
      cleanup();
      // Restore focus
      if (previousFocusRef.current) {
        focusManagement.restoreFocus(previousFocusRef.current);
      }
    };
  }, [isActive]);

  return containerRef;
};

/**
 * Hook for screen reader announcements
 * @returns {Function} Announce function
 */
export const useAnnounce = () => {
  return useCallback((message, priority = 'polite') => {
    announceToScreenReader(message, priority);
  }, []);
};

/**
 * Hook for user preferences
 * @returns {Object} User preferences
 */
export const useUserPreferences = () => {
  const [preferences, setPreferences] = useState({
    reducedMotion: prefersReducedMotion(),
    darkMode: prefersDarkMode(),
    highContrast: prefersHighContrast(),
  });

  useEffect(() => {
    const mediaQueries = {
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)'),
      darkMode: window.matchMedia('(prefers-color-scheme: dark)'),
      highContrast: window.matchMedia('(prefers-contrast: high)'),
    };

    const handleChange = (key) => (e) => {
      setPreferences((prev) => ({ ...prev, [key]: e.matches }));
    };

    Object.entries(mediaQueries).forEach(([key, mq]) => {
      mq.addEventListener('change', handleChange(key));
    });

    return () => {
      Object.entries(mediaQueries).forEach(([key, mq]) => {
        mq.removeEventListener('change', handleChange(key));
      });
    };
  }, []);

  return preferences;
};

/**
 * Hook for keyboard shortcuts
 * @param {Object} shortcuts - Map of key to callback
 * @param {Array} dependencies - Dependencies for callbacks
 */
export const useKeyboardShortcuts = (shortcuts, dependencies = []) => {
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Don't trigger in inputs (except Escape)
      if (
        (event.target.tagName === 'INPUT' ||
          event.target.tagName === 'TEXTAREA' ||
          event.target.isContentEditable) &&
        event.key !== 'Escape'
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      const withCtrl = event.ctrlKey || event.metaKey;
      const withShift = event.shiftKey;
      const withAlt = event.altKey;

      Object.entries(shortcuts).forEach(([shortcut, callback]) => {
        const parts = shortcut.toLowerCase().split('+');
        const mainKey = parts[parts.length - 1];
        const needsCtrl = parts.includes('ctrl') || parts.includes('meta');
        const needsShift = parts.includes('shift');
        const needsAlt = parts.includes('alt');

        if (
          key === mainKey &&
          withCtrl === needsCtrl &&
          withShift === needsShift &&
          withAlt === needsAlt
        ) {
          event.preventDefault();
          callback(event);
        }
      });
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, dependencies);
};

/**
 * Hook for managing focus on mount
 * @param {boolean} shouldFocus - Whether to focus on mount
 */
export const useFocusOnMount = (shouldFocus = true) => {
  const elementRef = useRef(null);

  useEffect(() => {
    if (shouldFocus && elementRef.current) {
      elementRef.current.focus();
    }
  }, [shouldFocus]);

  return elementRef;
};

/**
 * Hook for ARIA live region
 * @returns {Object} Ref and announce function
 */
export const useLiveRegion = (politeness = 'polite') => {
  const regionRef = useRef(null);

  const announce = useCallback((message) => {
    if (regionRef.current) {
      regionRef.current.textContent = message;
    }
  }, []);

  return { regionRef, announce };
};

/**
 * Hook for accessible disclosure (accordion, dropdown)
 * @param {boolean} initialExpanded - Initial expanded state
 * @returns {Object} State and handlers
 */
export const useDisclosure = (initialExpanded = false) => {
  const [isExpanded, setIsExpanded] = useState(initialExpanded);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);

  const toggle = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  const open = useCallback(() => {
    setIsExpanded(true);
  }, []);

  const close = useCallback(() => {
    setIsExpanded(false);
  }, []);

  return {
    isExpanded,
    toggle,
    open,
    close,
    buttonProps: {
      ref: buttonRef,
      'aria-expanded': isExpanded,
      onClick: toggle,
    },
    panelProps: {
      ref: panelRef,
      hidden: !isExpanded,
    },
  };
};

/**
 * Hook for roving tabindex (keyboard navigation in lists)
 * @param {number} itemCount - Number of items
 * @returns {Object} Current index and handlers
 */
export const useRovingTabIndex = (itemCount) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleKeyDown = useCallback(
    (event) => {
      switch (event.key) {
        case 'ArrowDown':
        case 'ArrowRight':
          event.preventDefault();
          setCurrentIndex((prev) => (prev + 1) % itemCount);
          break;
        case 'ArrowUp':
        case 'ArrowLeft':
          event.preventDefault();
          setCurrentIndex((prev) => (prev - 1 + itemCount) % itemCount);
          break;
        case 'Home':
          event.preventDefault();
          setCurrentIndex(0);
          break;
        case 'End':
          event.preventDefault();
          setCurrentIndex(itemCount - 1);
          break;
        default:
          break;
      }
    },
    [itemCount]
  );

  const getItemProps = useCallback(
    (index) => ({
      tabIndex: index === currentIndex ? 0 : -1,
      onKeyDown: handleKeyDown,
      onFocus: () => setCurrentIndex(index),
    }),
    [currentIndex, handleKeyDown]
  );

  return {
    currentIndex,
    setCurrentIndex,
    getItemProps,
  };
};

export default {
  useFocusTrap,
  useAnnounce,
  useUserPreferences,
  useKeyboardShortcuts,
  useFocusOnMount,
  useLiveRegion,
  useDisclosure,
  useRovingTabIndex,
};
