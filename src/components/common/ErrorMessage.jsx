/**
 * ErrorMessage Component
 * Displays error messages in a consistent style
 * Requirements: 20.1, 20.2, 20.5
 */

import React from 'react';
import { AlertCircle, X } from 'lucide-react';

/**
 * ErrorMessage Component
 * @param {Object} props
 * @param {string} props.message - Error message to display
 * @param {string} props.variant - Error variant: 'inline', 'alert', 'banner' (default: 'alert')
 * @param {Function} props.onDismiss - Callback when error is dismissed (optional)
 * @param {string} props.className - Additional CSS classes
 */
const ErrorMessage = ({ message, variant = 'alert', onDismiss, className = '' }) => {
  if (!message) return null;

  // Inline variant - small error text (for form fields)
  if (variant === 'inline') {
    return (
      <p className={`text-sm text-red-400 mt-1 ${className}`} role="alert">
        {message}
      </p>
    );
  }

  // Banner variant - full-width banner at top
  if (variant === 'banner') {
    return (
      <div
        className={`w-full bg-red-900/20 border-l-4 border-red-500 px-4 py-3 ${className}`}
        role="alert"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-200">{message}</p>
          </div>
          {onDismiss && (
            <button
              onClick={onDismiss}
              className="text-red-400 hover:text-red-300 transition-colors"
              aria-label="Zatvori"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // Alert variant (default) - card-style error message
  return (
    <div
      className={`bg-red-900/50 border border-red-500 rounded-lg px-4 py-3 ${className}`}
      role="alert"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-200">{message}</p>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-red-400 hover:text-red-300 transition-colors ml-3"
            aria-label="Zatvori"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};

/**
 * FieldError Component
 * Displays form field validation error
 * @param {Object} props
 * @param {string} props.error - Error message
 */
export const FieldError = ({ error }) => {
  if (!error) return null;

  return (
    <p className="text-sm text-red-400 mt-1" role="alert">
      {error}
    </p>
  );
};

/**
 * ErrorList Component
 * Displays multiple errors in a list
 * @param {Object} props
 * @param {Array<string>} props.errors - Array of error messages
 * @param {Function} props.onDismiss - Callback when errors are dismissed
 */
export const ErrorList = ({ errors, onDismiss }) => {
  if (!errors || errors.length === 0) return null;

  return (
    <div
      className="bg-red-900/50 border border-red-500 rounded-lg px-4 py-3"
      role="alert"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3 flex-1">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            {errors.length === 1 ? (
              <p className="text-sm text-red-200">{errors[0]}</p>
            ) : (
              <ul className="text-sm text-red-200 list-disc list-inside space-y-1">
                {errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-red-400 hover:text-red-300 transition-colors ml-3"
            aria-label="Zatvori"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorMessage;
