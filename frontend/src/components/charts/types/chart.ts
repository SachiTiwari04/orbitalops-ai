/**
 * DS-2 — Chart Configuration Types
 *
 * Configuration shapes that separate visual presentation from data.
 * A chart receives DataPoint[] for data and these configs for appearance.
 */

/**
 * Describes the visual configuration of a single data series.
 * The `dataKey` maps to a field name in the DataPoint record.
 */
export interface SeriesConfig {
  /** Field name in DataPoint to read values from */
  readonly dataKey: string;
  /** Human-readable label for legends and tooltips */
  readonly label: string;
  /** Override color (defaults to ChartRegistry series palette) */
  readonly color?: string;
  /** Line stroke width in pixels */
  readonly strokeWidth?: number;
  /** Render as dashed line (accessibility: differentiates without color) */
  readonly dashed?: boolean;
  /** Area fill opacity (AreaChart only) */
  readonly fillOpacity?: number;
}

/**
 * Configures an individual axis (X or Y).
 */
export interface AxisConfig {
  /** Axis label text */
  readonly label?: string;
  /** Custom tick formatter function */
  readonly tickFormatter?: (value: string | number) => string;
  /** Data domain [min, max] or 'auto' */
  readonly domain?: readonly [number | string, number | string];
  /** Hide the entire axis */
  readonly hide?: boolean;
}

/**
 * Configures the cartesian grid overlay.
 */
export interface GridConfig {
  /** Show horizontal grid lines */
  readonly showHorizontal?: boolean;
  /** Show vertical grid lines */
  readonly showVertical?: boolean;
  /** SVG dash pattern for grid lines */
  readonly strokeDasharray?: string;
}
