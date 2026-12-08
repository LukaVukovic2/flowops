/**
 * Badge Component
 * Reusable badge for status indicators
 * Optimized with React.memo for performance
 * Requirements: 14.9, 15.2, 36.1
 */

import React, { memo } from 'react';

const Badge = memo(({ children, variant = 'default', size = 'medium', className = '', style }) => {
  const baseClasses = 'inline-flex items-center font-medium rounded-full';

  const variantClasses = {
    default: 'bg-gray-100 text-gray-800',
    success: 'bg-green-100 text-green-800',
    danger: 'bg-red-100 text-red-800',
    warning: 'bg-yellow-100 text-yellow-800',
    info: 'bg-blue-100 text-blue-800',
    purple: 'bg-purple-100 text-purple-800',
  };

  const sizeClasses = {
    small: 'px-2 py-0.5 text-xs',
    medium: 'px-2.5 py-1 text-sm',
    large: 'px-3 py-1.5 text-base',
  };

  const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

  return <span className={classes} style={style}>{children}</span>;
});

Badge.displayName = 'Badge';

export default Badge;
