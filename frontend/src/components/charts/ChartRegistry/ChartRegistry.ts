/**
 * DS-2 — ChartRegistry
 *
 * The single source of truth for all visualization defaults across
 * the DS-2 framework. Chart components, the adapter, and the theme
 * layer all consume the registry instead of importing configuration
 * from multiple scattered files.
 *
 * Architecture:
 *   src/styles/tokens/ → chart-theme.ts → ChartRegistry.ts
 *
 * This is a plain TypeScript object — not a React context or class.
 * It is statically importable and tree-shakeable.
 */

import { CHART_THEME } from '../theme/chart-theme';
import { SERIES_COLORS, CHART_SEMANTIC_COLORS, DEFAULT_FILL_OPACITY } from '../theme/chart-colors';
import type { ChartRegistryConfig } from './types';

export const chartRegistry: ChartRegistryConfig = {
  colors: {
    seriesPalette: SERIES_COLORS,
    nominalColor: CHART_SEMANTIC_COLORS.nominal,
    warningColor: CHART_SEMANTIC_COLORS.warning,
    criticalColor: CHART_SEMANTIC_COLORS.critical,
    infoColor: CHART_SEMANTIC_COLORS.info,
  },

  gradients: {
    defaultFillOpacity: DEFAULT_FILL_OPACITY,
  },

  axis: {
    stroke: CHART_THEME.axis.stroke,
    tickFill: CHART_THEME.axis.tickFill,
    fontFamily: CHART_THEME.axis.fontFamily,
    fontSize: CHART_THEME.axis.fontSize,
    xAxisHeight: 30,
    yAxisWidth: 45,
  },

  grid: {
    stroke: CHART_THEME.grid.stroke,
    strokeDasharray: CHART_THEME.grid.strokeDasharray,
    showHorizontal: true,
    showVertical: false,
  },

  tooltip: {
    background: CHART_THEME.tooltip.background,
    border: CHART_THEME.tooltip.border,
    borderRadius: CHART_THEME.tooltip.borderRadius,
    textColor: CHART_THEME.tooltip.textColor,
    shadow: CHART_THEME.tooltip.shadow,
  },

  animation: {
    duration: CHART_THEME.animation.duration,
    easing: CHART_THEME.animation.easing,
    disableAfterMount: true,
  },

  chart: {
    defaultHeight: 250,
    defaultMargin: { top: 8, right: 16, bottom: 4, left: 0 },
    dotRadius: 0,
    activeDotRadius: 4,
    strokeWidth: 2,
    cursorStroke: CHART_THEME.cursor.stroke,
    cursorStrokeDasharray: CHART_THEME.cursor.strokeDasharray,
  },
} as const;
