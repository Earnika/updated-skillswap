/**
 * Input sanitization utilities
 * Sanitize and validate user inputs to prevent XSS and injection attacks
 */

/**
 * Sanitize string input
 * Remove potentially dangerous characters
 * @param {string} input - Input to sanitize
 * @returns {string} - Sanitized input
 */
const sanitizeString = (input) => {
  if (typeof input !== 'string') return input;
  
  // Remove HTML tags
  let sanitized = input.replace(/<[^>]*>/g, '');
  
  // Escape special characters
  sanitized = sanitized
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
  
  return sanitized.trim();
};

/**
 * Sanitize email
 * @param {string} email - Email to sanitize
 * @returns {string} - Sanitized email
 */
const sanitizeEmail = (email) => {
  if (typeof email !== 'string') return '';
  return email.toLowerCase().trim();
};

/**
 * Sanitize object recursively
 * @param {object} obj - Object to sanitize
 * @returns {object} - Sanitized object
 */
const sanitizeObject = (obj) => {
  if (typeof obj !== 'object' || obj === null) return obj;
  
  const sanitized = Array.isArray(obj) ? [] : {};
  
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      if (typeof obj[key] === 'string') {
        sanitized[key] = sanitizeString(obj[key]);
      } else if (typeof obj[key] === 'object') {
        sanitized[key] = sanitizeObject(obj[key]);
      } else {
        sanitized[key] = obj[key];
      }
    }
  }
  
  return sanitized;
};

/**
 * Validate file upload
 * @param {object} file - File object from multer
 * @param {object} options - Validation options
 * @returns {object} - { isValid: boolean, message: string }
 */
const validateFileUpload = (file, options = {}) => {
  const {
    maxSize = 5 * 1024 * 1024, // 5MB default
    allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  } = options;

  if (!file) {
    return {
      isValid: false,
      message: 'No file provided',
    };
  }

  // Check file size
  if (file.size > maxSize) {
    return {
      isValid: false,
      message: `File size exceeds ${maxSize / (1024 * 1024)}MB limit`,
    };
  }

  // Check file type
  if (!allowedTypes.includes(file.mimetype)) {
    return {
      isValid: false,
      message: `File type ${file.mimetype} not allowed. Allowed types: ${allowedTypes.join(', ')}`,
    };
  }

  return {
    isValid: true,
    message: 'File is valid',
  };
};

/**
 * Escape HTML for safe display
 * @param {string} html - HTML string to escape
 * @returns {string} - Escaped HTML
 */
const escapeHtml = (html) => {
  if (typeof html !== 'string') return html;
  
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };
  
  return html.replace(/[&<>"'/]/g, (char) => map[char]);
};

/**
 * Validate and sanitize URL
 * @param {string} url - URL to validate
 * @returns {object} - { isValid: boolean, sanitized: string, message: string }
 */
const validateUrl = (url) => {
  if (!url || typeof url !== 'string') {
    return {
      isValid: false,
      sanitized: '',
      message: 'Invalid URL',
    };
  }

  try {
    const urlObj = new URL(url);
    
    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return {
        isValid: false,
        sanitized: '',
        message: 'Only HTTP and HTTPS protocols are allowed',
      };
    }

    return {
      isValid: true,
      sanitized: urlObj.href,
      message: 'Valid URL',
    };
  } catch (error) {
    return {
      isValid: false,
      sanitized: '',
      message: 'Malformed URL',
    };
  }
};

/**
 * Remove dangerous characters from filename
 * @param {string} filename - Filename to sanitize
 * @returns {string} - Sanitized filename
 */
const sanitizeFilename = (filename) => {
  if (typeof filename !== 'string') return '';
  
  // Remove path traversal attempts
  let sanitized = filename.replace(/\.\./g, '');
  
  // Remove special characters except dots, dashes, and underscores
  sanitized = sanitized.replace(/[^a-zA-Z0-9._-]/g, '_');
  
  return sanitized;
};

module.exports = {
  sanitizeString,
  sanitizeEmail,
  sanitizeObject,
  validateFileUpload,
  escapeHtml,
  validateUrl,
  sanitizeFilename,
};
