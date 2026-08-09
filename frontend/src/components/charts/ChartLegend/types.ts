import type { RechartsLegendPayload } from '@/components/charts/adapters/recharts';

export interface ChartLegendProps {
  /** Recharts injects the legend payload */
  readonly payload?: RechartsLegendPayload[];
  /** Optional custom formatter for the legend text */
  readonly formatter?: (value: string, entry: RechartsLegendPayload, index: number) => React.ReactNode;
}
