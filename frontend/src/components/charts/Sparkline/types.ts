export interface SparklinePoint {
  readonly value: number;
}

export interface SparklineProps {
  /** Array of values to plot */
  readonly data: readonly SparklinePoint[] | readonly number[];
  /** Optional key to extract value from data objects, if data is an array of objects */
  readonly dataKey?: string;
  /** Stroke color of the line */
  readonly color?: string;
  /** Stroke width of the line */
  readonly strokeWidth?: number;
  /** Fill the area under the line with a gradient */
  readonly fillArea?: boolean;
  /** Additional CSS class names */
  readonly className?: string;
}
