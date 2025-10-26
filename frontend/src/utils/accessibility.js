/**
 * Accessibility Utilities
 * Helper functions for improving accessibility
 */

/**
 * Trap focus within an element (for modals, dropdowns)
 * @param {HTMLElement} element - Container element
 * @returns {Function} Cleanup function
 */
export const trapFocus = (element) => {
  const focusableElements = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  const handleTabKey = (e) => {
    if (e.key !== 'Tab') return;

    if (e.shiftKey) {
      // Shift + Tab
      if (document.activeElement === firstElement) {
        lastElement.focus();
        e.preventDefault();
      }
    } else {
      // Tab
      if (document.activeElement === lastElement) {
        firstElement.focus();
        e.preventDefault();
      }
    }
  };

  element.addEventListener('keydown', handleTabKey);

  // Focus first element
  firstElement?.focus();

  // Return cleanup function
  return () => {
    element.removeEventListener('keydown', handleTabKey);
  };
};

/**
 * Announce message to screen readers
 * @param {string} message - Message to announce
 * @param {string} priority - 'polite' or 'assertive'
 */
export const announceToScreenReader = (message, priority = 'polite') => {
  const announcement = document.createElement('div');
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', priority);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.className = 'sr-only';
  announcement.textContent = message;

  document.body.appendChild(announcement);

  // Remove after announcement
  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
};

/**
 * Check if user prefers reduced motion
 * @returns {boolean}
 */
export const prefersReducedMotion = () => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Check if user prefers dark mode
 * @returns {boolean}
 */
export const prefersDarkMode = () => {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

/**
 * Check if user prefers high contrast
 * @returns {boolean}
 */
export const prefersHighContrast = () => {
  return window.matchMedia('(prefers-contrast: high)').matches;
};

/**
 * Get contrast ratio between two colors
 * @param {string} color1 - First color (hex)
 * @param {string} color2 - Second color (hex)
 * @returns {number} Contrast ratio
 */
export const getContrastRatio = (color1, color2) => {
  const getLuminance = (hex) => {
    const rgb = parseInt(hex.slice(1), 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = (rgb >> 0) & 0xff;

    const [rs, gs, bs] = [r, g, b].map((c) => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });

    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };

  const l1 = getLuminance(color1);
  const l2 = getLuminance(color2);

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
};

/**
 * Check if contrast ratio meets WCAG AA standards
 * @param {string} foreground - Foreground color
 * @param {string} background - Background color
 * @param {boolean} isLargeText - Is text large (18pt+ or 14pt+ bold)
 * @returns {boolean}
 */
export const meetsWCAGAA = (foreground, background, isLargeText = false) => {
  const ratio = getContrastRatio(foreground, background);
  return isLargeText ? ratio >= 3 : ratio >= 4.5;
};

/**
 * Generate unique ID for accessibility
 * @param {string} prefix - ID prefix
 * @returns {string}
 */
export const generateA11yId = (prefix = 'a11y') => {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Keyboard shortcuts manager
 */
export class KeyboardShortcuts {
  constructor() {
    this.shortcuts = new Map();
    this.handleKeyDown = this.handleKeyDown.bind(this);
  }

  /**
   * Register a keyboard shortcut
   * @param {string} key - Key combination (e.g., '/', 'ctrl+k')
   * @param {Function} callback - Function to call
   * @param {string} description - Description for help
   */
  register(key, callback, description = '') {
    this.shortcuts.set(key.toLowerCase(), { callback, description });
  }

  /**
   * Unregister a keyboard shortcut
   * @param {string} key - Key combination
   */
  unregister(key) {
    this.shortcuts.delete(key.toLowerCase());
  }

  /**
   * Handle keydown event
   * @param {KeyboardEvent} event
   */
  handleKeyDown(event) {
    // Don't trigger shortcuts when typing in inputs
    if (
      event.target.tagName === 'INPUT' ||
      event.target.tagName === 'TEXTAREA' ||
      event.target.isContentEditable
    ) {
      // Except for Escape key
      if (event.key !== 'Escape') return;
    }

    const key = this.getKeyString(event);
    const shortcut = this.shortcuts.get(key);

    if (shortcut) {
      event.preventDefault();
      shortcut.callback(event);
    }
  }

  /**
   * Get key string from event
   * @param {KeyboardEvent} event
   * @returns {string}
   */
  getKeyString(event) {
    const parts = [];
    if (event.ctrlKey) parts.push('ctrl');
    if (event.altKey) parts.push('alt');
    if (event.shiftKey) parts.push('shift');
    if (event.metaKey) parts.push('meta');
    parts.push(event.key.toLowerCase());
    return parts.join('+');
  }

  /**
   * Start listening for keyboard shortcuts
   */
  start() {
    document.addEventListener('keydown', this.handleKeyDown);
  }

  /**
   * Stop listening for keyboard shortcuts
   */
  stop() {
    document.removeEventListener('keydown', this.handleKeyDown);
  }

  /**
   * Get all registered shortcuts
   * @returns {Array}
   */
  getAll() {
    return Array.from(this.shortcuts.entries()).map(([key, { description }]) => ({
      key,
      description,
    }));
  }
}

/**
 * Focus management utilities
 */
export const focusManagement = {
  /**
   * Store current focus
   * @returns {HTMLElement}
   */
  storeFocus() {
    return document.activeElement;
  },

  /**
   * Restore focus to element
   * @param {HTMLElement} element
   */
  restoreFocus(element) {
    if (element && element.focus) {
      element.focus();
    }
  },

  /**
   * Move focus to element
   * @param {HTMLElement} element
   * @param {boolean} preventScroll
   */
  moveFocus(element, preventScroll = false) {
    if (element && element.focus) {
      element.focus({ preventScroll });
    }
  },

  /**
   * Get all focusable elements in container
   * @param {HTMLElement} container
   * @returns {Array<HTMLElement>}
   */
  getFocusableElements(container = document) {
    return Array.from(
      container.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.disabled && el.offsetParent !== null);
  },

  /**
   * Focus first element in container
   * @param {HTMLElement} container
   */
  focusFirst(container) {
    const elements = this.getFocusableElements(container);
    if (elements.length > 0) {
      elements[0].focus();
    }
  },

  /**
   * Focus last element in container
   * @param {HTMLElement} container
   */
  focusLast(container) {
    const elements = this.getFocusableElements(container);
    if (elements.length > 0) {
      elements[elements.length - 1].focus();
    }
  },
};

/**
 * ARIA utilities
 */
export const aria = {
  /**
   * Set ARIA attributes
   * @param {HTMLElement} element
   * @param {Object} attributes
   */
  set(element, attributes) {
    Object.entries(attributes).forEach(([key, value]) => {
      if (value === null || value === undefined) {
        element.removeAttribute(`aria-${key}`);
      } else {
        element.setAttribute(`aria-${key}`, value);
      }
    });
  },

  /**
   * Toggle ARIA expanded
   * @param {HTMLElement} element
   */
  toggleExpanded(element) {
    const expanded = element.getAttribute('aria-expanded') === 'true';
    element.setAttribute('aria-expanded', !expanded);
  },

  /**
   * Set ARIA live region
   * @param {HTMLElement} element
   * @param {string} politeness - 'polite' or 'assertive'
   */
  setLive(element, politeness = 'polite') {
    element.setAttribute('aria-live', politeness);
    element.setAttribute('aria-atomic', 'true');
  },
};

export default {
  trapFocus,
  announceToScreenReader,
  prefersReducedMotion,
  prefersDarkMode,
  prefersHighContrast,
  getContrastRatio,
  meetsWCAGAA,
  generateA11yId,
  KeyboardShortcuts,
  focusManagement,
  aria,
};
