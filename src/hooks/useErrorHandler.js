/**
 * useErrorHandler Hook
 * Centralized error handling with notifications and state management
 * Requirements: 20.1, 20.2, 20.5, 20.6, 20.7
 */

import { useState, useCallback } from 'react';
import { useNotification } from '../context/NotificationContext';
import { useTranslation } from '../context/TranslationContext';
import { 
  handleApiError, 
  getFieldErrors, 
  isNetworkError,
  isAuthError,
  isForbiddenError,
  isValidationError 
} from '../utils/errorHandler';

/**
 * Hook for handling errors with consistent patterns
 * @param {Object} options - Configuration options
 * @param {boolean} options.showNotification - Whether to show error notifications (default: true)
 * @param {string} options.context - Context string for error logging
 * @returns {Object} Error handling utilities
 */
export const useErrorHandler = (options = {}) => {
  const { 
    showNotification = true, 
    context = '' 
  } = options;

  const { showError } = useNotification();
  const { t } = useTranslation();

  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isNetworkErr, setIsNetworkErr] = useState(false);

  /**
   * Handle an error with consistent processing
   * @param {Error} err - The error object
   * @param {Object} customOptions - Custom options for this specific error
   * @returns {string} The error message
   */
  const handleError = useCallback((err, customOptions = {}) => {
    const {
      showNotification: customShowNotification = showNotification,
      customMessage = null,
      logContext = context
    } = customOptions;

    // Extract user-friendly error message
    const errorMessage = customMessage || handleApiError(err, logContext, t);
    
    // Update state
    setError(errorMessage);
    setIsNetworkErr(isNetworkError(err));

    // Extract field-specific errors for forms
    const validationErrors = getFieldErrors(err);
    setFieldErrors(validationErrors);

    // Show notification if configured
    if (customShowNotification) {
      // Use specific message for network errors
      if (isNetworkError(err)) {
        showError(t('errors.network'));
      } else if (isAuthError(err)) {
        showError(t('errors.unauthorized'));
      } else if (isForbiddenError(err)) {
        showError(t('errors.forbidden'));
      } else {
        showError(errorMessage);
      }
    }

    return errorMessage;
  }, [showNotification, context, t, showError]);

  /**
   * Clear all error state
   */
  const clearError = useCallback(() => {
    setError(null);
    setFieldErrors({});
    setIsNetworkErr(false);
  }, []);

  /**
   * Clear a specific field error
   * @param {string} fieldName - Name of the field to clear
   */
  const clearFieldError = useCallback((fieldName) => {
    setFieldErrors(prev => {
      const updated = { ...prev };
      delete updated[fieldName];
      return updated;
    });
  }, []);

  /**
   * Get error for a specific field
   * @param {string} fieldName - Name of the field
   * @returns {string|null}
   */
  const getFieldError = useCallback((fieldName) => {
    return fieldErrors[fieldName] || null;
  }, [fieldErrors]);

  return {
    // State
    error,
    fieldErrors,
    isNetworkError: isNetworkErr,
    hasError: !!error || Object.keys(fieldErrors).length > 0,

    // Methods
    handleError,
    clearError,
    clearFieldError,
    getFieldError,

    // Utility functions exposed for convenience
    isAuthError,
    isForbiddenError,
    isValidationError,
  };
};

export default useErrorHandler;
