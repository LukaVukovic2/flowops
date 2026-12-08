/**
 * Select Component
 * Reusable dropdown select with validation error display
 * Responsive and touch-friendly with 44px minimum height
 * Requirements: 12.6, 15.2, 13.6, 13.9
 */

import React, { forwardRef } from 'react';

const Select = forwardRef(({
  label,
  name,
  options = [],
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
      <select
        ref={ref}
        id={name}
        name={name}
        disabled={disabled}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`select ${error ? 'input-error' : ''} ${className}`}
        style={{ fontSize: '16px' }} // Prevent zoom on iOS
        {...props}
      >
        {placeholder && (
          <option value="" className="text-neutral-400">
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            className="bg-neutral-700 text-neutral-50"
          >
            {option.label}
          </option>
        ))}
      </select>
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

Select.displayName = 'Select';

export default Select;
