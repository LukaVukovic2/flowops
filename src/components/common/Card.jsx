/**
 * Card Component
 * Reusable card container with hover effects
 * Responsive padding adjusts for mobile
 * Optimized with React.memo for performance
 * Requirements: 14.8, 14.9, 13.1, 13.2, 13.3, 36.1
 */

import React, { memo } from 'react';

const Card = memo(({ 
  children, 
  variant = 'default',
  hover = true,
  padding = 'medium',
  className = '',
  onClick,
  ...props
}) => {
  const baseClasses = 'rounded-lg border transition-all duration-200';

  const variantClasses = {
    default: 'bg-neutral-800 border-neutral-700',
    primary: 'bg-primary-500/10 border-primary-500/30',
    secondary: 'bg-secondary-500/10 border-secondary-500/30',
    success: 'bg-success/10 border-success/30',
    warning: 'bg-warning/10 border-warning/30',
    danger: 'bg-error/10 border-error/30',
    info: 'bg-info/10 border-info/30',
  };

  const hoverClasses = hover ? 'md:hover:shadow-lg md:hover:shadow-neutral-900/50 md:hover:-translate-y-0.5 active:shadow-md' : '';
  const clickableClasses = onClick ? 'cursor-pointer touch-target' : '';

  const paddingClasses = {
    none: 'p-0',
    small: 'p-3 md:p-4',
    medium: 'p-4 md:p-6',
    large: 'p-6 md:p-8',
  };

  const classes = `
    ${baseClasses}
    ${variantClasses[variant]}
    ${hoverClasses}
    ${clickableClasses}
    ${paddingClasses[padding]}
    ${className}
  `.trim().replace(/\s+/g, ' ');

  return (
    <div 
      className={classes} 
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyPress={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') onClick(e); } : undefined}
      {...props}
    >
      {children}
    </div>
  );
});

Card.displayName = 'Card';

export default Card;
