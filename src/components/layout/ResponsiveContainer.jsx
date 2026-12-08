/**
 * ResponsiveContainer Component
 * Provides consistent responsive padding and width constraints
 * Requirements: 13.1, 13.2, 13.3, 13.7
 */

import React from 'react';

const ResponsiveContainer = ({ 
  children, 
  maxWidth = 'full',
  className = '',
  ...props
}) => {
  const maxWidthClasses = {
    'sm': 'max-w-screen-sm',
    'md': 'max-w-screen-md',
    'lg': 'max-w-screen-lg',
    'xl': 'max-w-screen-xl',
    '2xl': 'max-w-screen-2xl',
    'full': 'max-w-full',
  };

  const classes = `
    container-responsive
    ${maxWidthClasses[maxWidth]}
    ${className}
  `.trim().replace(/\s+/g, ' ');

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

export default ResponsiveContainer;
