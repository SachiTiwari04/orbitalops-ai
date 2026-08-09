import React from 'react';
import type { StatusType } from '../StatusBadge/types';

export type GlassCardVariant = 'default' | 'metric' | 'interactive' | 'outlined' | 'critical';

export interface GlassCardProps {
  /** Optional title displayed in the default header */
  title?: string;
  /** Optional subtitle displayed below the title */
  subtitle?: string;
  /** Main content of the card */
  children?: React.ReactNode;
  /** Additional custom CSS class */
  className?: string;
  /** Optional inline styles */
  style?: React.CSSProperties;
  /** Visual variant of the card */
  variant?: GlassCardVariant;
  /** Optional status indicator */
  status?: StatusType;
  /** Whether the card is currently loading data */
  loading?: boolean;
  /** Optional custom header element (overrides title/subtitle) */
  header?: React.ReactNode;
  /** Optional footer element */
  footer?: React.ReactNode;
  /** HTML id for accessibility */
  id?: string;
  /** Click handler for interactive variants */
  onClick?: () => void;
}
