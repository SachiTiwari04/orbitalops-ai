/**
 * DS-2 — Chart Event Types
 *
 * Callback signatures for chart interactions.
 * These abstract away engine-specific event objects so workspaces
 * never depend on Recharts event types directly.
 */

import type { DataPoint } from './data';

/**
 * Fired when a user clicks a data point in a chart.
 */
export type OnDataPointClick = (
  point: DataPoint,
  seriesKey: string,
  event: React.MouseEvent,
) => void;

/**
 * Fired when a user selects a brush/zoom range.
 */
export type OnBrush = (
  startIndex: number,
  endIndex: number,
) => void;

/**
 * Predefined time range identifiers.
 * 'mission' is reserved for a future sprint once the backend
 * supports full mission-history retrieval.
 */
export type TimeRangePreset = '5m' | '15m' | '1h' | '6h' | '24h' | 'mission';

/**
 * A custom time range with explicit start/end boundaries.
 */
export interface CustomTimeRange {
  readonly start: Date;
  readonly end: Date;
}

/**
 * Union type for all supported time range values.
 */
export type TimeRange = TimeRangePreset | CustomTimeRange;

/**
 * Fired when the user selects a different time range.
 */
export type OnTimeRangeChange = (range: TimeRange) => void;
