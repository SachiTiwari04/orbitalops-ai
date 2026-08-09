import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChartEngine,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ADAPTER_DEFAULTS,
} from '@/components/charts/adapters/recharts';
import { chartRegistry } from '../ChartRegistry';
import { createGradientStops } from '../theme';
import { ChartTooltip } from '../ChartTooltip';
import { ChartLegend } from '../ChartLegend';
import type { AreaChartProps } from './types';

/**
 * AreaChart
 *
 * DS-2 reusable time-series area chart.
 * Strictly presentation-only. Delegates all Recharts rendering to the adapter.
 * Supports SVG gradients automatically based on series colors.
 */
const AreaChart: React.FC<AreaChartProps> = ({
  data,
  series,
  xAxis,
  yAxis,
  grid,
  stacked = false,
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
      const gradientId = `gradient-${config.dataKey}`;
      
      return {
        ...config,
        color,
        gradientId,
      };
    });
  }, [series]);

  // Determine if animations should play
  const isAnimationActive = animate && !chartRegistry.animation.disableAfterMount;

  return (
    <div className={`ds-chart-wrapper ${className}`} style={{ width: '100%', height: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChartEngine data={data as any[]} margin={ADAPTER_DEFAULTS.chart.margin}>
          <defs>
            {processedSeries.map((s) => {
              const gradient = createGradientStops(s.color, s.gradientId);
              return (
                <linearGradient key={gradient.id} id={gradient.id} x1="0" y1="0" x2="0" y2="1">
                  {gradient.stops.map((stop, idx) => (
                    <stop 
                      key={`${gradient.id}-stop-${idx}`}
                      offset={stop.offset} 
                      stopColor={stop.stopColor} 
                      stopOpacity={s.fillOpacity ?? stop.stopOpacity} 
                    />
                  ))}
                </linearGradient>
              );
            })}
          </defs>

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
            <Area
              key={s.dataKey}
              {...ADAPTER_DEFAULTS.area}
              type="monotone"
              dataKey={s.dataKey}
              name={s.label}
              stroke={s.color}
              strokeWidth={s.strokeWidth ?? ADAPTER_DEFAULTS.area.strokeWidth}
              fill={`url(#${s.gradientId})`}
              fillOpacity={1} // Actual opacity is controlled by the gradient stops
              stackId={stacked ? '1' : undefined}
              isAnimationActive={isAnimationActive}
            />
          ))}
        </AreaChartEngine>
      </ResponsiveContainer>
    </div>
  );
};

export default React.memo(AreaChart);
