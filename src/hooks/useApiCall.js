/**
 * useApiCall Hook
 * Custom hook for API calls with built-in error handling and loading states
 * Requirements: 20.1, 20.2, 20.5, 20.6
 */

import { useState, useCallback } from 'react';
import { useNotification } from '../context/NotificationContext';
import { useTranslation } from '../context/TranslationContext';
import { handleApiError, getFieldErrors, isNetworkError } from '../utils/errorHandler';

/**
 * Custom hook for API calls with error handling
 * @param {Function} apiFunction - Async function that makes the API call
 * @param {Object} options - Configuration options
 * @param {boolean} options.showSuccessNotification - Show success notification after successful call
 * @param {string} options.successMessage - Custom success message
 * @param {boolean} options.showErrorNotification - Show error notification after failed call (default: true)
 * @param {string} options.errorContext - Context for error logging
 * @returns {Object} { data, loading, error, fieldErrors, execute, reset }
 */
export const useApiCall = (apiFunction, options = {}) => {
  const {
    showSuccessNotification = false,
    successMessage = null,
    showErrorNotification = true,
    errorContext = '',
  } = options;

  const { showSuccess, showError } = useNotification();
  const { t } = useTranslation();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  /**
   * Execute the API call
   * @param {...any} args - Arguments to pass to the API function
   * @returns {Promise<any>} Result from API call
   */
  const execute = useCallback(
    async (...args) => {
      try {
        setLoading(true);
        setError(null);
        setFieldErrors({});

        const result = await apiFunction(...args);
        
        setData(result);

        // Show success notification if configured
        if (showSuccessNotification) {
          const message = successMessage || t('success.operationSuccess');
          showSuccess(message);
        }

        return result;
      } catch (err) {
        // Extract error message
        const errorMessage = handleApiError(err, errorContext, t);
        setError(errorMessage);

        // Extract field-specific errors
        const validationErrors = getFieldErrors(err);
        setFieldErrors(validationErrors);

        // Show error notification if configured
        if (showErrorNotification) {
          // Use different message for network errors
          if (isNetworkError(err)) {
            showError(t('errors.network'));
          } else {
            showError(errorMessage);
          }
        }

        // Re-throw error for caller to handle if needed
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [apiFunction, errorContext, showSuccessNotification, successMessage, showErrorNotification, t, showSuccess, showError]
  );

  /**
   * Reset all state
   */
  const reset = useCallback(() => {
    setData(null);
    setLoading(false);
    setError(null);
    setFieldErrors({});
  }, []);

  return {
    data,
    loading,
    error,
    fieldErrors,
    execute,
    reset,
  };
};

export default useApiCall;
