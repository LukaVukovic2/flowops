/**
 * Input Component
 * Reusable input field with validation error display
 * Responsive and touch-friendly with 44px minimum height
 * Requirements: 12.6, 15.2, 20.1, 13.6, 13.9
 */

import React, { forwardRef } from 'react';

const Input = forwardRef(({
  label,
  name,
  type = 'text',
  placeholder,
  error,
  disabled = false,
  required = false,
  className = '',
  ...props
}, ref) => {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={name}
          className="label"
        >
          {label}
          {required && <span className="text-error ml-1">*</span>}
        </label>
      )}
      <input
        ref={ref}
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`input ${error ? 'input-error' : ''} ${className}`}
        style={{ fontSize: '16px' }} // Prevent zoom on iOS
        {...props}
      />
      {error && (
        <p
          id={`${name}-error`}
          className="error-text"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
