import React from 'react';
import type { WorkspaceShellProps } from './types';
import './WorkspaceShell.css';

/**
 * WorkspaceShell
 * 
 * Purpose:
 * Universal page container for all OrbitalOps workspaces.
 * 
 * Used by:
 * All pages in src/pages
 * 
 * Future:
 * Breadcrumbs, Tabs
 */
export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  children,
  className = '',
  disableScroll = false,
}) => {
  return (
    <div className={`workspace-shell ${disableScroll ? 'fixed' : 'scrollable'} ${className}`}>
      {children}
    </div>
  );
};

export default React.memo(WorkspaceShell);
