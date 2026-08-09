/**
 * DS-2 — Shared Data Types
 *
 * Domain-agnostic data shapes consumed by all chart components.
 * Workspaces transform their domain models (TelemetryHistoryPoint, etc.)
 * into these generic shapes before passing them to charts.
 */

/**
 * A generic key-value record representing a single row of chart data.
 *
 * @example
 * const point: DataPoint = { timestamp: '14:30:01', battery: 72.4, temperature: 28.1 };
 */
export type DataPoint = Record<string, string | number | null | undefined>;

/**
 * A DataPoint with a mandatory `timestamp` field.
 * Used by time-series charts (LineChart, AreaChart) to enforce
 * timestamp presence at the type level.
 */
export interface TimeSeriesPoint extends DataPoint {
  readonly timestamp: string | number;
}

/**
 * A named, ordered collection of DataPoints with display metadata.
 * Used when charts need to iterate over multiple datasets.
 */
export interface DataSeries {
  /** Unique identifier for this series */
  readonly key: string;
  /** Human-readable label (used in legends and tooltips) */
  readonly label: string;
  /** The data points in this series */
  readonly data: readonly DataPoint[];
  /** Optional override color for this series */
  readonly color?: string;
}
