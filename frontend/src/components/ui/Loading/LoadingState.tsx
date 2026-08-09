import React from 'react';
import type { LoadingStateProps } from './types';
import './Loading.css';

/**
 * LoadingState
 * 
 * Purpose:
 * Generic spinner state for components or sections.
 */
export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading...',
  className = '',
}) => {
  return (
    <div className={`loading-state ${className}`} role="status" aria-label={message}>
      <div className="loading-spinner" />
      {message && <span className="loading-message">{message}</span>}
    </div>
  );
};

export default React.memo(LoadingState);
