/**
 * DS-2 — Recharts Adapter Types
 *
 * Engine-specific type mappings that translate between OrbitalOps
 * chart interfaces and Recharts internal types.
 *
 * These types are ONLY used within the adapter layer.
 * Chart components and workspaces import from `@/components/charts/types/` instead.
 */

/**
 * Recharts tooltip payload item shape.
 * Used by ChartTooltip to render themed tooltip content.
 */
export interface RechartsTooltipPayload {
  readonly name: string;
  readonly value: number | string;
  readonly dataKey: string;
  readonly color: string;
  readonly payload: Record<string, unknown>;
}

/**
 * Recharts legend payload item shape.
 * Used by ChartLegend to render themed legend entries.
 */
export interface RechartsLegendPayload {
  readonly value: string;
  readonly type: string;
  readonly id: string;
  readonly color: string;
  readonly dataKey: string;
  readonly inactive?: boolean;
}
