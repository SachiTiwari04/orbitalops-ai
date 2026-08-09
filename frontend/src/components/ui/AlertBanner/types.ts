import React from 'react';

export type AlertVariant = 'success' | 'warning' | 'critical' | 'error' | 'info';

export interface AlertBannerProps {
  /** Alert message */
  title: string;
  /** Detailed description */
  description?: string;
  /** Severity variant */
  variant?: AlertVariant;
  /** Action buttons */
  actions?: React.ReactNode;
  /** Whether the alert can be dismissed */
  dismissible?: boolean;
  /** Callback when dismissed */
  onDismiss?: () => void;
  /** Custom class name */
  className?: string;
}
