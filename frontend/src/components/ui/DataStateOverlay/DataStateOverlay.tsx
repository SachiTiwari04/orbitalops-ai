import React from 'react';
import { Loader, Inbox, WifiOff, AlertTriangle, RefreshCw } from 'lucide-react';
import type { DataStateOverlayProps, DataState } from './types';
import './DataStateOverlay.css';

/**
 * Default messages for each data state.
 * Can be overridden via the `message` prop.
 */
const DEFAULT_MESSAGES: Record<DataState, string> = {
  loading: 'Loading data…',
  empty: 'No data available',
  offline: 'Connection offline',
  error: 'Failed to load data',
};

/**
 * Default icons for each data state.
 * Can be overridden via the `icon` prop.
 */
const DEFAULT_ICONS: Record<DataState, React.ReactNode> = {
  loading: <Loader className="data-state-spinner" size={28} aria-hidden="true" />,
  empty: <Inbox size={28} aria-hidden="true" />,
  offline: <WifiOff size={28} aria-hidden="true" />,
  error: <AlertTriangle size={28} aria-hidden="true" />,
};

/**
 * DataStateOverlay
 *
 * A reusable DS-1 primitive that renders contextual state indicators
 * when a data-driven component has no renderable content.
 *
 * Consumers:
 *   - ChartContainer (charts)
 *   - DataTable (tables)
 *   - Digital Twin viewer (future)
 *   - Mission Simulation panels (future)
 *   - Ground Station maps (future)
 *   - 3D viewers (future)
 *   - Mission Replay timeline (future)
 */
const DataStateOverlay: React.FC<DataStateOverlayProps> = ({
  status,
  message,
  onRetry,
  icon,
  className = '',
}) => {
  const displayMessage = message || DEFAULT_MESSAGES[status];
  const displayIcon = icon || DEFAULT_ICONS[status];

  return (
    <div
      className={`data-state-overlay data-state-overlay--${status} ${className}`}
      role="status"
      aria-live="polite"
      aria-label={displayMessage}
    >
      <div className="data-state-overlay__icon">
        {displayIcon}
      </div>
      <p className="data-state-overlay__message">
        {displayMessage}
      </p>
      {onRetry && (status === 'error' || status === 'offline') && (
        <button
          type="button"
          className="data-state-overlay__retry"
          onClick={onRetry}
          aria-label="Retry loading data"
        >
          <RefreshCw size={14} aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
};

export default React.memo(DataStateOverlay);
