/**
 * DS-2 — Recharts Adapter
 *
 * ╔══════════════════════════════════════════════════════════════╗
 * ║  THIS IS THE ONLY FILE IN THE APPLICATION THAT MAY IMPORT  ║
 * ║  DIRECTLY FROM 'recharts'.                                 ║
 * ║                                                            ║
 * ║  All chart components MUST import engine primitives from   ║
 * ║  this adapter, never from 'recharts' directly.             ║
 * ║                                                            ║
 * ║  Lint enforcement: grep -r "from 'recharts'" should match  ║
 * ║  ONLY this file.                                           ║
 * ╚══════════════════════════════════════════════════════════════╝
 *
 * Architecture:
 *   OrbitalOps Chart Components
 *          ↓
 *   This Adapter (applies ChartRegistry defaults)
 *          ↓
 *   Recharts Engine
 *
 * The adapter re-exports Recharts primitives with OrbitalOps
 * defaults pre-applied from the ChartRegistry. Workspace
 * developers get themed charts without manual configuration.
 */

import {
  ResponsiveContainer,
  LineChart as RechartsLineChart,
  AreaChart as RechartsAreaChart,
  BarChart as RechartsBarChart,
  Line,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Brush,
} from 'recharts';

import { chartRegistry } from '../../ChartRegistry';

/**
 * Re-export ResponsiveContainer directly.
 * It requires no customization — it simply makes charts fill their parent.
 */
export { ResponsiveContainer };

/**
 * Re-export Recharts chart engines.
 * Renamed to avoid collision with OrbitalOps chart component names.
 */
export {
  RechartsLineChart as LineChartEngine,
  RechartsAreaChart as AreaChartEngine,
  RechartsBarChart as BarChartEngine,
};

/**
 * Re-export Recharts series elements.
 * These are used inside chart engines to define data series.
 */
export { Line, Area, Bar };

/**
 * Re-export axis, grid, tooltip, legend, and brush.
 * Chart components apply registry defaults when using these.
 */
export { XAxis, YAxis, CartesianGrid, Tooltip, Legend, Brush };

/**
 * Pre-resolved default props derived from the ChartRegistry.
 * Chart components spread these onto Recharts primitives.
 *
 * Usage (inside a chart component):
 *   <XAxis {...ADAPTER_DEFAULTS.xAxis} />
 *   <CartesianGrid {...ADAPTER_DEFAULTS.grid} />
 */
export const ADAPTER_DEFAULTS = {
  xAxis: {
    stroke: chartRegistry.axis.stroke,
    tick: {
      fill: chartRegistry.axis.tickFill,
      fontFamily: chartRegistry.axis.fontFamily,
      fontSize: chartRegistry.axis.fontSize,
    },
    tickLine: false,
    axisLine: { stroke: chartRegistry.axis.stroke },
    height: chartRegistry.axis.xAxisHeight,
  },
  yAxis: {
    stroke: chartRegistry.axis.stroke,
    tick: {
      fill: chartRegistry.axis.tickFill,
      fontFamily: chartRegistry.axis.fontFamily,
      fontSize: chartRegistry.axis.fontSize,
    },
    tickLine: false,
    axisLine: false as const,
    width: chartRegistry.axis.yAxisWidth,
  },
  grid: {
    stroke: chartRegistry.grid.stroke,
    strokeDasharray: chartRegistry.grid.strokeDasharray,
    horizontal: chartRegistry.grid.showHorizontal,
    vertical: chartRegistry.grid.showVertical,
  },
  line: {
    strokeWidth: chartRegistry.chart.strokeWidth,
    dot: false as const,
    activeDot: { r: chartRegistry.chart.activeDotRadius },
  },
  area: {
    strokeWidth: chartRegistry.chart.strokeWidth,
    dot: false as const,
    activeDot: { r: chartRegistry.chart.activeDotRadius },
    fillOpacity: chartRegistry.gradients.defaultFillOpacity,
  },
  bar: {
    radius: [4, 4, 0, 0] as [number, number, number, number],
  },
  chart: {
    margin: chartRegistry.chart.defaultMargin,
  },
  cursor: {
    stroke: chartRegistry.chart.cursorStroke,
    strokeDasharray: chartRegistry.chart.cursorStrokeDasharray,
  },
} as const;
