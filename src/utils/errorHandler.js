/**
 * Error Handler Utility
 * Centralized error handling with Croatian messages
 * Requirements: 20.1, 20.2, 20.5, 20.6, 20.7
 */

/**
 * Extract user-friendly error message from API error response
 * Never exposes technical details or stack traces to users
 * @param {Error} error - Error object from API call
 * @param {Function} t - Translation function
 * @returns {string} User-friendly Croatian error message
 */
export const getErrorMessage = (error, t = (key) => key) => {
  // Network error (no response from server)
  if (!error.response) {
    if (error.request) {
      // Request was made but no response received
      return t ? t('errors.network') : 'Greška u mreži. Provjerite vezu.';
    }
    // Something else happened while setting up the request
    return t ? t('errors.generic') : 'Došlo je do greške';
  }

  // HTTP error response from server
  const { status, data } = error.response;

  // Handle nested error object structure from validation middleware
  if (data && data.error && typeof data.error === 'object') {
    // Check for validation errors with details
    if (data.error.details && Array.isArray(data.error.details)) {
      // Return first field error message, or generic message
      const firstError = data.error.details[0];
      if (firstError && firstError.message) {
        return firstError.message;
      }
    }
    // Return the error message from the error object
    if (data.error.message) {
      return data.error.message;
    }
  }

  // Check for custom error message from backend (in Croatian)
  if (data && data.message) {
    return data.message;
  }

  if (data && typeof data.error === 'string') {
    return data.error;
  }

  // Map HTTP status codes to Croatian messages
  switch (status) {
    case 400:
      return t ? t('errors.badRequest') : 'Neispravan zahtjev';
    case 401:
      return t ? t('errors.unauthorized') : 'Niste autorizirani za ovu akciju';
    case 403:
      return t ? t('errors.forbidden') : 'Pristup zabranjen';
    case 404:
      return t ? t('errors.notFound') : 'Traženi resurs nije pronađen';
    case 408:
      return t ? t('errors.timeout') : 'Zahtjev je istekao';
    case 409:
      return t ? t('errors.conflict') : 'Konflikt podataka';
    case 429:
      return t ? t('errors.tooManyRequests') : 'Previše zahtjeva. Pokušajte kasnije.';
    case 500:
      return t ? t('errors.server') : 'Greška na poslužitelju';
    case 503:
      return t ? t('errors.serviceUnavailable') : 'Usluga trenutno nije dostupna';
    default:
      if (status >= 400 && status < 500) {
        return t ? t('errors.badRequest') : 'Neispravan zahtjev';
      }
      if (status >= 500) {
        return t ? t('errors.server') : 'Greška na poslužitelju';
      }
      return t ? t('errors.generic') : 'Došlo je do greške';
  }
};

/**
 * Extract field-specific validation errors from API response
 * @param {Error} error - Error object from API call
 * @returns {Object} Field errors object { fieldName: errorMessage }
 */
export const getFieldErrors = (error) => {
  if (!error.response || !error.response.data) {
    return {};
  }

  const { data } = error.response;

  // Check for validation errors array from express-validator
  if (data.errors && Array.isArray(data.errors)) {
    return data.errors.reduce((acc, err) => {
      if (err.path || err.param) {
        const field = err.path || err.param;
        acc[field] = err.msg;
      }
      return acc;
    }, {});
  }

  // Check for validation errors object
  if (data.validationErrors && typeof data.validationErrors === 'object') {
    return data.validationErrors;
  }

  // Check for fields object
  if (data.fields && typeof data.fields === 'object') {
    return data.fields;
  }

  return {};
};

/**
 * Check if error is a network error (no connection)
 * @param {Error} error - Error object
 * @returns {boolean}
 */
export const isNetworkError = (error) => {
  return !error.response && error.request;
};

/**
 * Check if error is an authentication error (401)
 * @param {Error} error - Error object
 * @returns {boolean}
 */
export const isAuthError = (error) => {
  return error.response && error.response.status === 401;
};

/**
 * Check if error is a forbidden error (403)
 * @param {Error} error - Error object
 * @returns {boolean}
 */
export const isForbiddenError = (error) => {
  return error.response && error.response.status === 403;
};

/**
 * Check if error is a validation error (400 with validation details)
 * @param {Error} error - Error object
 * @returns {boolean}
 */
export const isValidationError = (error) => {
  if (!error.response || error.response.status !== 400) {
    return false;
  }

  const { data } = error.response;
  return !!(data && (data.errors || data.validationErrors || data.fields));
};

/**
 * Check if error is a server error (5xx)
 * @param {Error} error - Error object
 * @returns {boolean}
 */
export const isServerError = (error) => {
  return error.response && error.response.status >= 500;
};

/**
 * Log error for debugging (only in development)
 * Never expose sensitive information
 * @param {Error} error - Error object
 * @param {string} context - Context where error occurred
 */
export const logError = (error, context = '') => {
  if (process.env.NODE_ENV === 'development') {
    console.error(`[Error${context ? ' in ' + context : ''}]:`, {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      url: error.config?.url,
    });
  }
};

/**
 * Handle API error with consistent logging and message extraction
 * @param {Error} error - Error object from API call
 * @param {string} context - Context where error occurred
 * @param {Function} t - Translation function
 * @returns {string} User-friendly error message
 */
export const handleApiError = (error, context, t) => {
  logError(error, context);
  const message = getErrorMessage(error, t);
  
  // Defensive: ensure we always return a string
  if (typeof message === 'string') {
    return message;
  }
  
  // Fallback if message is an object or undefined
  if (message && typeof message === 'object') {
    return message.message || message.error || JSON.stringify(message);
  }
  
  return t ? t('errors.generic') : 'Došlo je do greške';
};

export default {
  getErrorMessage,
  getFieldErrors,
  isNetworkError,
  isAuthError,
  isForbiddenError,
  isValidationError,
  isServerError,
  logError,
  handleApiError,
};
