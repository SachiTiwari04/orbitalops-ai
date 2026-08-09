import React from 'react';
import type { ButtonProps } from './types';
import './Button.css';

/**
 * Button
 * 
 * Purpose:
 * Core interactive element for forms and actions.
 * 
 * Variants:
 * primary, secondary, danger, ghost
 * 
 * Future:
 * Storybook compatibility
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  className = '',
  disabled,
  ...props
}, ref) => {
  return (
    <button
      ref={ref}
      className={`button-component variant-${variant} size-${size} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="spinner" aria-hidden="true">...</span>
      ) : icon ? (
        icon
      ) : null}
      {children}
    </button>
  );
});

Button.displayName = 'Button';
