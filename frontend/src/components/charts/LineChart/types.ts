import type { TimeSeriesPoint, SeriesConfig, AxisConfig, GridConfig } from '../types';

export interface LineChartProps {
  /** The time-series data to render */
  readonly data: readonly TimeSeriesPoint[];
  /** Configuration for each line series */
  readonly series: readonly SeriesConfig[];
  /** Optional X-axis configuration */
  readonly xAxis?: AxisConfig;
  /** Optional Y-axis configuration */
  readonly yAxis?: AxisConfig;
  /** Optional grid configuration */
  readonly grid?: GridConfig;
  /** Whether to show the themed tooltip on hover (default: true) */
  readonly showTooltip?: boolean;
  /** Whether to show the themed legend (default: false) */
  readonly showLegend?: boolean;
  /** Whether to animate the chart (default: true) */
  readonly animate?: boolean;
  /** Optional custom formatter for tooltip/legend values */
  readonly valueFormatter?: (value: number | string, dataKey: string) => string;
  /** Optional custom formatter for tooltip labels */
  readonly labelFormatter?: (label: string | number) => string;
  /** Additional CSS class names */
  readonly className?: string;
}
