/**
 * FormFieldError Component
 * Displays field-specific validation error messages
 * Requirements: 20.1, 12.8
 */

import React from 'react';
import { AlertCircle } from 'lucide-react';

/**
 * FormFieldError Component
 * @param {Object} props
 * @param {string} props.error - Error message to display
 * @param {string} props.fieldName - Name of the field (for accessibility)
 * @param {string} props.className - Additional CSS classes
 */
const FormFieldError = ({ error, fieldName, className = '' }) => {
  if (!error) return null;

  return (
    <div 
      className={`flex items-start gap-2 mt-1 text-red-400 text-sm ${className}`}
      role="alert"
      aria-live="polite"
      id={fieldName ? `${fieldName}-error` : undefined}
    >
      <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
      <span>{error}</span>
    </div>
  );
};

export default FormFieldError;
