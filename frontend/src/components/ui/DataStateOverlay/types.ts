/**
 * DS-1 — DataStateOverlay Types
 */

import type React from 'react';

/**
 * The four supported data states.
 * Every data-driven component should handle all four.
 */
export type DataState = 'loading' | 'empty' | 'offline' | 'error';

export interface DataStateOverlayProps {
  /** Current data state */
  readonly status: DataState;
  /** Optional custom message (overrides the default per-state message) */
  readonly message?: string;
  /** Retry callback — renders a retry button when provided (relevant for error/offline) */
  readonly onRetry?: () => void;
  /** Custom icon override (replaces the default per-state icon) */
  readonly icon?: React.ReactNode;
  /** Additional CSS class names */
  readonly className?: string;
}
