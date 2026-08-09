import React from 'react';
import type { MetricGridProps } from './types';
import './MetricGrid.css';

/**
 * MetricGrid
 *
 * Provides a standardized responsive grid layout for MetricCards.
 * Can be reused across Dashboard, Analytics, Satellite, and Ground Stations workspaces.
 */
export const MetricGrid: React.FC<MetricGridProps> = ({
  children,
  className = '',
}) => {
  return (
    <div className={`metric-grid ${className}`}>
      {children}
    </div>
  );
};

export default React.memo(MetricGrid);
