import type React from 'react';
import type { DataState } from '@/components/ui/DataStateOverlay/types';

/**
 * ChartContainer Props
 *
 * Enhanced for DS-2 with a unified `status` prop that delegates
 * to DataStateOverlay. The legacy `loading` and `emptyState` props
 * are preserved for backward compatibility during the deprecation period.
 */
export interface ChartContainerProps {
  /** Chart heading */
  readonly title: string;
  /** Secondary heading */
  readonly subtitle?: string;
  /** Toolbar slot — typically <ChartToolbar /> */
  readonly toolbar?: React.ReactNode;
  /** Chart content */
  readonly children: React.ReactNode;
  /** Additional CSS class names */
  readonly className?: string;

  // --- DS-2 enhanced state management ---

  /**
   * Unified data state. When set, delegates rendering to DataStateOverlay.
   * Supersedes the legacy `loading` and `emptyState` props.
   */
  readonly status?: DataState;
  /** Custom message for the DataStateOverlay */
  readonly statusMessage?: string;
  /** Retry callback passed to DataStateOverlay (shown for error/offline) */
  readonly onRetry?: () => void;

  // --- Legacy props (backward-compatible, deprecated) ---

  /**
   * @deprecated Use `status="loading"` instead.
   * Retained for backward compatibility with PC-1A components.
   */
  readonly loading?: boolean;
  /**
   * @deprecated Use `status="empty"` with `statusMessage` instead.
   * Retained for backward compatibility with PC-1A components.
   */
  readonly emptyState?: React.ReactNode;
}
