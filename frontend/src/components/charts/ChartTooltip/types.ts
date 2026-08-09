import type { RechartsTooltipPayload } from '@/components/charts/adapters/recharts';

export interface ChartTooltipProps {
  /** Recharts injects this when active */
  readonly active?: boolean;
  /** Recharts injects the tooltip payload */
  readonly payload?: RechartsTooltipPayload[];
  /** Recharts injects the current x-axis label (often timestamp) */
  readonly label?: string | number;
  /** Optional custom formatter for the main label (e.g. date formatting) */
  readonly labelFormatter?: (label: string | number) => string;
  /** Optional custom formatter for individual values */
  readonly valueFormatter?: (value: number | string, dataKey: string) => string;
}
