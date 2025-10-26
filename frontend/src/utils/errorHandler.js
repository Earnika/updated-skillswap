// Map HTTP status codes to user-friendly messages
const ERROR_MESSAGES = {
  400: 'Invalid request. Please check your input.',
  401: 'Session expired. Please login again.',
  403: "You don't have permission for this action.",
  404: 'The requested resource was not found.',
  409: 'This resource already exists.',
  422: 'Unable to process your request. Please check your input.',
  429: 'Too many requests. Please try again later.',
  500: 'Something went wrong on our end. Please try again later.',
  502: 'Server is temporarily unavailable. Please try again later.',
  503: 'Service is currently unavailable. Please try again later.',
};

// Get user-friendly error message
export const getErrorMessage = (error) => {
  // Network error (no response)
  if (!error.response) {
    if (error.message === 'Network Error') {
      return 'Unable to connect to the server. Please check your internet connection.';
    }
    return 'An unexpected error occurred. Please try again.';
  }

  const status = error.response.status;
  
  // Use server message if available
  if (error.response.data?.message) {
    return error.response.data.message;
  }

  // Use predefined message for status code
  return ERROR_MESSAGES[status] || 'An unexpected error occurred. Please try again.';
};

// Handle API errors and show notifications
export const handleApiError = (error, addNotification, customMessage = null) => {
  const message = customMessage || getErrorMessage(error);
  
  // Show notification
  if (addNotification) {
    addNotification('error', message);
  }

  // Handle 401 - redirect to login
  if (error.response?.status === 401) {
    // Clear auth token
    localStorage.removeItem('token');
    
    // Redirect to login after a short delay
    setTimeout(() => {
      window.location.href = '/login';
    }, 1500);
  }

  // Log error in development
  if (process.env.NODE_ENV === 'development') {
    console.error('API Error:', {
      status: error.response?.status,
      message: error.response?.data?.message,
      error: error.message,
      url: error.config?.url
    });
  }

  return message;
};

// Validate form field
export const validateField = (name, value, rules = {}) => {
  const errors = [];

  // Required validation
  if (rules.required && !value) {
    errors.push(`${name} is required`);
  }

  // Min length validation
  if (rules.minLength && value && value.length < rules.minLength) {
    errors.push(`${name} must be at least ${rules.minLength} characters`);
  }

  // Max length validation
  if (rules.maxLength && value && value.length > rules.maxLength) {
    errors.push(`${name} must not exceed ${rules.maxLength} characters`);
  }

  // Email validation
  if (rules.email && value && !/^\S+@\S+\.\S+$/.test(value)) {
    errors.push('Please enter a valid email address');
  }

  // Pattern validation
  if (rules.pattern && value && !rules.pattern.test(value)) {
    errors.push(rules.patternMessage || `${name} format is invalid`);
  }

  // Custom validation
  if (rules.custom && value) {
    const customError = rules.custom(value);
    if (customError) {
      errors.push(customError);
    }
  }

  return errors.length > 0 ? errors[0] : null;
};

// Validate entire form
export const validateForm = (formData, validationRules) => {
  const errors = {};
  let isValid = true;

  Object.keys(validationRules).forEach((field) => {
    const error = validateField(field, formData[field], validationRules[field]);
    if (error) {
      errors[field] = error;
      isValid = false;
    }
  });

  return { isValid, errors };
};

// Retry failed request
export const retryRequest = async (requestFn, maxRetries = 3, delay = 1000) => {
  let lastError;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await requestFn();
    } catch (error) {
      lastError = error;
      
      // Don't retry on client errors (4xx)
      if (error.response?.status >= 400 && error.response?.status < 500) {
        throw error;
      }

      // Wait before retrying
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
      }
    }
  }

  throw lastError;
};

// Check if error is network error
export const isNetworkError = (error) => {
  return !error.response && error.message === 'Network Error';
};

// Check if error is authentication error
export const isAuthError = (error) => {
  return error.response?.status === 401;
};

// Check if error is permission error
export const isPermissionError = (error) => {
  return error.response?.status === 403;
};

// Format validation errors from server
export const formatValidationErrors = (errors) => {
  if (Array.isArray(errors)) {
    return errors.join(', ');
  }
  
  if (typeof errors === 'object') {
    return Object.values(errors).flat().join(', ');
  }
  
  return errors;
};
