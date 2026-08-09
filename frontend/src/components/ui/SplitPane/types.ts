import React from 'react';

export interface SplitPaneProps {
  /** Left or Top panel */
  panelA: React.ReactNode;
  /** Right or Bottom panel */
  panelB: React.ReactNode;
  /** Split direction */
  direction?: 'horizontal' | 'vertical';
  /** Initial size of Panel A in pixels or percentage (e.g. "300px" or "50%") */
  initialSizeA?: string;
  /** Minimum size of Panel A */
  minSizeA?: string;
  /** Minimum size of Panel B */
  minSizeB?: string;
  /** Optional custom CSS class */
  className?: string;
}
