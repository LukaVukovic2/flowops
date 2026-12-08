/**
 * ResponsiveGrid Component
 * Responsive grid layout that adapts to screen size
 * Requirements: 13.1, 13.2, 13.3, 13.4
 */

import React from 'react';

const ResponsiveGrid = ({ 
  children, 
  columns = 3,
  gap = 'medium',
  className = '',
  ...props
}) => {
  const gapClasses = {
    'small': 'gap-3 md:gap-4',
    'medium': 'gap-4 md:gap-6',
    'large': 'gap-6 md:gap-8',
  };

  const columnClasses = {
    1: 'grid-cols-1',
    2: 'grid-responsive-2',
    3: 'grid-responsive-3',
  };

  const classes = `
    grid
    ${columnClasses[columns] || columnClasses[3]}
    ${gapClasses[gap]}
    ${className}
  `.trim().replace(/\s+/g, ' ');

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

export default ResponsiveGrid;
