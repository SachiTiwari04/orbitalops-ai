import React from 'react';
import { DataStateOverlay } from '@/components/ui/DataStateOverlay';
import type { ChartContainerProps } from './types';
import './ChartContainer.css';

/**
 * ChartContainer
 *
 * Reusable chart wrapper for the OrbitalOps Design System.
 * Provides consistent layout (title, subtitle, toolbar slot, children)
 * with integrated DataStateOverlay for loading, empty, offline, and error states.
 *
 * DS-2 Enhancement:
 *   The `status` prop unifies state rendering via DataStateOverlay.
 *   Legacy `loading` and `emptyState` props are preserved for backward
 *   compatibility with PC-1A components during the deprecation period.
 */
const ChartContainer: React.FC<ChartContainerProps> = ({
  title,
  subtitle,
  toolbar,
  children,
  className = '',
  status,
  statusMessage,
  onRetry,
  // Legacy props (backward-compatible)
  loading = false,
  emptyState,
}) => {
  /**
   * Resolve the effective data state.
   * DS-2 `status` prop takes precedence over legacy props.
   */
  const effectiveStatus = status
    ?? (loading ? 'loading' as const : undefined)
    ?? (emptyState ? 'empty' as const : undefined);

  return (
    <div
      className={`chart-container ${className}`}
      role="region"
      aria-label={title}
    >
      <div className="chart-container-header">
        <div className="chart-container-title-group">
          <h3 className="chart-container-title">{title}</h3>
          {subtitle && (
            <p className="chart-container-subtitle">{subtitle}</p>
          )}
        </div>
        {toolbar && (
          <div className="chart-container-toolbar">{toolbar}</div>
        )}
      </div>
      <div className="chart-container-body">
        {effectiveStatus ? (
          <DataStateOverlay
            status={effectiveStatus}
            message={statusMessage}
            onRetry={onRetry}
          />
        ) : (
          children
        )}
      </div>
    </div>
  );
};

export default React.memo(ChartContainer);
