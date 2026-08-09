import React from 'react';
import type { StatusType } from '../StatusBadge/types';

export type MetricTrend = 'up' | 'down' | 'stable' | 'none' | 'up-bad' | 'down-good';

export interface MetricCardProps {
  /** Icon displayed on the left */
  icon: React.ReactNode;
  /** Label for the metric */
  label: string;
  /** Numerical value to display */
  value: number;
  /** Unit string (e.g., '°C', 'kbps') */
  unit: string;
  /** Status indicator */
  status: StatusType;
  /** Trend direction */
  trend: MetricTrend;
  /** Number of decimal places for animated value */
  decimals?: number;
  /** Optional sparkline component */
  sparkline?: React.ReactNode;
  /** Loading state */
  loading?: boolean;
  /** Custom semantic color for the metric value text */
  valueColor?: string;
}
