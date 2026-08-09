/**
 * DS-2 — Chart Theme
 *
 * Resolves OrbitalOps design tokens into chart-specific configuration.
 * Recharts requires concrete JS values (hex strings, numbers), not CSS variables.
 * This module bridges the gap by consuming `src/styles/tokens/` and producing
 * a structured theme object.
 *
 * IMPORTANT: Never hardcode color/font values here. Always derive from tokens.
 */

import { colors } from '@/styles/tokens/colors';
import { typography } from '@/styles/tokens/typography';
import { radius } from '@/styles/tokens/radius';
import { shadow } from '@/styles/tokens/shadow';

export const CHART_THEME = {
  axis: {
    stroke: colors.text.tertiary,
    tickFill: colors.text.secondary,
    fontFamily: typography.fontFamily.mono,
    fontSize: 11,
  },
  grid: {
    stroke: colors.border.default,
    strokeDasharray: '3 3',
  },
  tooltip: {
    background: colors.background.secondary,
    border: colors.border.default,
    borderRadius: radius.md,
    textColor: colors.text.primary,
    shadow: shadow.lg,
  },
  legend: {
    textColor: colors.text.secondary,
    activeColor: colors.text.primary,
  },
  animation: {
    duration: 250,
    easing: 'ease-out' as const,
  },
  cursor: {
    stroke: colors.accent.blue,
    strokeDasharray: '4 4',
  },
} as const;

export type ChartTheme = typeof CHART_THEME;
