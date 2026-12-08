/**
 * FormLayout Component
 * Responsive form layout that stacks vertically on mobile
 * Requirements: 13.4, 13.9
 */

import React from 'react';

const FormLayout = ({ 
  children, 
  columns = 1,
  gap = 'medium',
  stackOnMobile = true,
  className = '',
  ...props
}) => {
  const gapClasses = {
    'small': 'gap-3',
    'medium': 'gap-4 md:gap-6',
    'large': 'gap-6 md:gap-8',
  };

  const columnClasses = {
    1: 'flex flex-col',
    2: stackOnMobile ? 'stack-mobile' : 'grid grid-cols-1 md:grid-cols-2',
  };

  const classes = `
    ${columnClasses[columns] || columnClasses[1]}
    ${gapClasses[gap]}
    ${className}
  `.trim().replace(/\s+/g, ' ');

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

export default FormLayout;
