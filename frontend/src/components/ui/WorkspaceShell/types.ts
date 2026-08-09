import React from 'react';

export interface WorkspaceShellProps {
  /** The main content of the workspace */
  children: React.ReactNode;
  /** Optional custom CSS class */
  className?: string;
  /** Disable scrolling if the workspace manages its own layout (like Dashboard) */
  disableScroll?: boolean;
}
