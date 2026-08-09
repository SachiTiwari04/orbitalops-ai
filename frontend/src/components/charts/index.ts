/**
 * DS-2 — OrbitalOps Visualization Framework (Barrel Export)
 *
 * Public API for all chart infrastructure components.
 * Workspace pages import from this barrel:
 *
 *   import { ChartContainer, chartRegistry } from '@/components/charts';
 *   import type { DataPoint, SeriesConfig } from '@/components/charts';
 */

// --- Infrastructure Components ---
export { ChartContainer } from './ChartContainer';
export type { ChartContainerProps } from './ChartContainer';

export { ChartToolbar } from './ChartToolbar';
export type { ChartToolbarProps } from './ChartToolbar';

export { ChartTooltip } from './ChartTooltip';
export type { ChartTooltipProps } from './ChartTooltip';

export { ChartLegend } from './ChartLegend';
export type { ChartLegendProps } from './ChartLegend';

// --- Chart Primitives ---
export { LineChart } from './LineChart';
export type { LineChartProps } from './LineChart';

export { AreaChart } from './AreaChart';
export type { AreaChartProps } from './AreaChart';

export { BarChart } from './BarChart';
export type { BarChartProps } from './BarChart';

export { GaugeChart } from './GaugeChart';
export type { GaugeChartProps, GaugeThreshold } from './GaugeChart';

export { Sparkline } from './Sparkline';
export type { SparklineProps, SparklinePoint } from './Sparkline';

// --- UI Controls ---
export { TimeRangeSelector } from './TimeRangeSelector';
export type { TimeRangeSelectorProps, TimeRangeOption } from './TimeRangeSelector';

// --- Chart Registry ---
export { chartRegistry } from './ChartRegistry';
export type { ChartRegistryConfig } from './ChartRegistry';

// --- Theme ---
export {
  CHART_THEME,
  SERIES_COLORS,
  CHART_SEMANTIC_COLORS,
  DEFAULT_FILL_OPACITY,
  createGradientStops,
} from './theme';
export type { ChartTheme } from './theme';

// --- Shared Types ---
export type {
  DataPoint,
  TimeSeriesPoint,
  DataSeries,
  SeriesConfig,
  AxisConfig,
  GridConfig,
  OnDataPointClick,
  OnBrush,
  OnTimeRangeChange,
  TimeRange,
  TimeRangePreset,
  CustomTimeRange,
} from './types';

// --- Adapter (for internal chart component use only) ---
// Workspaces should NOT import from the adapter directly.
// These exports exist so chart components within charts/ can access them.
// Re-exporting through this barrel keeps imports consistent.
export { ADAPTER_DEFAULTS } from './adapters/recharts';
