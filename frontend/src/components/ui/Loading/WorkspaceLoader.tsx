import React from 'react';
import type { WorkspaceLoaderProps } from './types';
import './Loading.css';

/**
 * WorkspaceLoader
 * 
 * Purpose:
 * Full-page Suspense fallback loader.
 */
export const WorkspaceLoader: React.FC<WorkspaceLoaderProps> = ({
  message = 'Initializing workspace...',
}) => {
  return (
    <div className="workspace-loader" role="status" aria-label={message}>
      <div className="loading-spinner" />
      <span>{message}</span>
    </div>
  );
};

export default React.memo(WorkspaceLoader);
