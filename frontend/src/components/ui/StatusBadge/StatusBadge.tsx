import React from 'react';
import type { StatusBadgeProps, StatusType } from './types';
import './StatusBadge.css';

/**
 * StatusBadge
 * 
 * Purpose:
 * Reusable indicator for system states, alerts, and connections.
 * 
 * Used by:
 * PageHeader, GlassCard, MetricCard, DataTable
 * 
 * Future:
 * Storybook compatibility
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  pulse = true,
  size = 'md',
  className = '',
}) => {
  // Map all status strings to lower case for standard CSS classes
  const normalizedStatus = status.toLowerCase().replace(' ', '-');
  
  // Format the label if not provided
  const displayLabel = label ?? status.toUpperCase();

  return (
    <span
      className={`status-badge status-${normalizedStatus} size-${size} ${pulse ? 'pulse' : ''} ${className}`}
      role="status"
      aria-label={`Status: ${displayLabel}`}
    >
      <span className="badge-dot" />
      <span className="badge-label">{displayLabel}</span>
    </span>
  );
};

export default React.memo(StatusBadge);
