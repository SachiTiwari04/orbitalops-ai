export type TimeRangeOption = '1m' | '5m' | '15m' | '30m' | '1h' | '6h' | '24h';

export interface TimeRangeSelectorProps {
  /** The currently selected time range */
  readonly selected: TimeRangeOption;
  /** Callback fired when the user selects a new time range */
  readonly onChange: (range: TimeRangeOption) => void;
  /** Optional override for available options */
  readonly options?: readonly TimeRangeOption[];
  /** Whether the selector is disabled */
  readonly disabled?: boolean;
  /** Additional CSS class names */
  readonly className?: string;
}
