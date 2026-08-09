/**
 * DS-2 — Chart Color Palette & Gradients
 *
 * Defines the ordered series color palette and SVG gradient factory.
 * All colors are derived from the DS-1 accent palette.
 */

import { colors } from '@/styles/tokens/colors';

/**
 * Ordered series color palette for auto-assignment.
 * When a SeriesConfig omits `color`, the chart component assigns
 * colors from this array by series index.
 */
export const SERIES_COLORS = [
  colors.accent.green,   // #00ff88 — nominal / battery
  colors.accent.amber,   // #ffaa00 — warning / temperature
  colors.accent.blue,    // #00d4ff — info / signal
  colors.accent.purple,  // #aa77ff — power / secondary
  colors.accent.red,     // #ff4466 — critical / alert
] as const;

/**
 * Semantic color aliases for charts with domain-aware coloring.
 */
export const CHART_SEMANTIC_COLORS = {
  nominal: colors.accent.green,
  warning: colors.accent.amber,
  critical: colors.accent.red,
  info: colors.accent.blue,
} as const;

/**
 * Creates an SVG linear gradient definition for area chart fills.
 * Returns JSX-compatible props for an SVG `<linearGradient>` element.
 *
 * @param color - The fill color (hex string)
 * @param id - Unique gradient ID for SVG `<defs>`
 */
export function createGradientStops(color: string, id: string) {
  return {
    id,
    stops: [
      { offset: '0%', stopColor: color, stopOpacity: 0.3 },
      { offset: '100%', stopColor: color, stopOpacity: 0 },
    ],
  } as const;
}

/** Default area chart fill opacity */
export const DEFAULT_FILL_OPACITY = 0.15;
