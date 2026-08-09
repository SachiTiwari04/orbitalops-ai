export interface GaugeThreshold {
  readonly value: number;
  readonly color: string;
}

export interface GaugeChartProps {
  /** The current value to display */
  readonly value: number;
  /** Minimum value of the gauge (default: 0) */
  readonly min?: number;
  /** Maximum value of the gauge (default: 100) */
  readonly max?: number;
  /** Optional label to display below the value (e.g. 'Battery') */
  readonly label?: string;
  /** Optional unit to display next to the value (e.g. '%') */
  readonly unit?: string;
  /** Optional threshold markers. The arc color will match the highest exceeded threshold */
  readonly thresholds?: readonly GaugeThreshold[];
  /** Optional base color if no thresholds are met/provided */
  readonly baseColor?: string;
  /** Whether to animate the initial render (default: true) */
  readonly animate?: boolean;
  /** Custom formatter for the displayed value */
  readonly valueFormatter?: (value: number) => string;
  /** Additional CSS class names */
  readonly className?: string;
}
