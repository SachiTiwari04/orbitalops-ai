import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChartEngine,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ADAPTER_DEFAULTS,
} from '@/components/charts/adapters/recharts';
import { chartRegistry } from '@/components/charts/ChartRegistry';
import { ChartTooltip } from '../ChartTooltip';
import { ChartLegend } from '../ChartLegend';
import type { LineChartProps } from './types';

/**
 * LineChart
 *
 * DS-2 reusable time-series line chart.
 * Strictly presentation-only. Delegates all Recharts rendering to the adapter.
 */
const LineChart: React.FC<LineChartProps> = ({
  data,
  series,
  xAxis,
  yAxis,
  grid,
  showTooltip = true,
  showLegend = false,
  animate = true,
  valueFormatter,
  labelFormatter,
  className = '',
}) => {
  // Memoize series processing to avoid unnecessary array mapping on re-renders
  const processedSeries = useMemo(() => {
    return series.map((config, index) => {
      // Auto-assign color from registry if not provided
      const color = config.color || chartRegistry.colors.seriesPalette[index % chartRegistry.colors.seriesPalette.length] as string;
      
      return {
        ...config,
        color,
      };
    });
  }, [series]);

  // Determine if animations should play
  const isAnimationActive = animate && !chartRegistry.animation.disableAfterMount;

  return (
    <div className={`ds-chart-wrapper ${className}`} style={{ width: '100%', height: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChartEngine data={data as any[]} margin={ADAPTER_DEFAULTS.chart.margin}>
          {(!grid || grid.showHorizontal || grid.showVertical) && (
            <CartesianGrid
              {...ADAPTER_DEFAULTS.grid}
              horizontal={grid?.showHorizontal ?? ADAPTER_DEFAULTS.grid.horizontal}
              vertical={grid?.showVertical ?? ADAPTER_DEFAULTS.grid.vertical}
            />
          )}

          {(!xAxis || !xAxis.hide) && (
            <XAxis
              {...ADAPTER_DEFAULTS.xAxis}
              dataKey="timestamp"
              tickFormatter={xAxis?.tickFormatter}
              domain={xAxis?.domain as any}
            />
          )}

          {(!yAxis || !yAxis.hide) && (
            <YAxis
              {...ADAPTER_DEFAULTS.yAxis}
              tickFormatter={yAxis?.tickFormatter}
              domain={yAxis?.domain as any}
            />
          )}

          {showTooltip && (
            <Tooltip
              content={
                <ChartTooltip
                  labelFormatter={labelFormatter}
                  valueFormatter={valueFormatter}
                />
              }
              cursor={ADAPTER_DEFAULTS.cursor}
            />
          )}

          {showLegend && (
            <Legend
              content={<ChartLegend />}
              verticalAlign="bottom"
              height={36}
            />
          )}

          {processedSeries.map((s) => (
            <Line
              key={s.dataKey}
              {...ADAPTER_DEFAULTS.line}
              type="monotone"
              dataKey={s.dataKey}
              name={s.label}
              stroke={s.color}
              strokeWidth={s.strokeWidth ?? ADAPTER_DEFAULTS.line.strokeWidth}
              strokeDasharray={s.dashed ? '5 5' : undefined}
              isAnimationActive={isAnimationActive}
            />
          ))}
        </LineChartEngine>
      </ResponsiveContainer>
    </div>
  );
};

export default React.memo(LineChart);
