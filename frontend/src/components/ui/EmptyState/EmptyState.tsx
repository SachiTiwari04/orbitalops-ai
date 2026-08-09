import React from 'react';
import type { EmptyStateProps } from './types';
import './EmptyState.css';

/**
 * EmptyState
 * 
 * Purpose:
 * Universal component for representing 'no data' or 'not configured'.
 * 
 * Used by:
 * DataTable, Data streams
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  className = '',
}) => {
  return (
    <div className={`empty-state ${className}`}>
      {icon && (
        <div className="empty-state-icon" aria-hidden="true">
          {icon}
        </div>
      )}
      <h3 className="empty-state-title">{title}</h3>
      {description && (
        <p className="empty-state-description">{description}</p>
      )}
      {(primaryAction || secondaryAction) && (
        <div className="empty-state-actions">
          {primaryAction}
          {secondaryAction}
        </div>
      )}
    </div>
  );
};

export default React.memo(EmptyState);
