import type React from 'react';

export interface ChartToolbarProps {
  /** Injected by the workspace (e.g. title, summary stats) */
  readonly leftSlot?: React.ReactNode;
  /** Injected by the workspace (e.g. custom filters) */
  readonly centerSlot?: React.ReactNode;
  /** Injected by the workspace (e.g. time range selector, export buttons) */
  readonly rightSlot?: React.ReactNode;
  /** Optional additional CSS classes */
  readonly className?: string;
}
