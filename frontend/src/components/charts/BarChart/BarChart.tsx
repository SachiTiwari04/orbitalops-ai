import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChartEngine,
  Bar,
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
import type { BarChartProps } from './types';

/**
 * BarChart
 *
 * DS-2 reusable bar chart.
 * Strictly presentation-only.
 */
const BarChart: React.FC<BarChartProps> = ({
  data,
  series,
  xAxis,
  yAxis,
  grid,
  stacked = false,
  layout = 'horizontal',
  showTooltip = true,
  showLegend = false,
  animate = true,
  valueFormatter,
  labelFormatter,
  className = '',
}) => {
  const processedSeries = useMemo(() => {
    return series.map((config, index) => {
      const color = config.color || chartRegistry.colors.seriesPalette[index % chartRegistry.colors.seriesPalette.length] as string;
      return {
        ...config,
        color,
      };
    });
  }, [series]);

  const isAnimationActive = animate && !chartRegistry.animation.disableAfterMount;

  // For vertical layout, Recharts needs YAxis to be category and XAxis to be number.
  // We'll auto-configure the types based on layout.
  const xAxisType = layout === 'vertical' ? 'number' : 'category';
  const yAxisType = layout === 'vertical' ? 'category' : 'number';

  return (
    <div className={`ds-chart-wrapper ${className}`} style={{ width: '100%', height: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChartEngine 
          data={data as any[]} 
          margin={ADAPTER_DEFAULTS.chart.margin}
          layout={layout}
        >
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
              type={xAxisType}
              dataKey={layout === 'horizontal' ? 'timestamp' : undefined}
              tickFormatter={xAxis?.tickFormatter}
              domain={xAxis?.domain as any}
            />
          )}

          {(!yAxis || !yAxis.hide) && (
            <YAxis
              {...ADAPTER_DEFAULTS.yAxis}
              type={yAxisType}
              dataKey={layout === 'vertical' ? 'timestamp' : undefined}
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
              cursor={{ fill: 'var(--color-bg-tertiary)', opacity: 0.4 }}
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
            <Bar
              key={s.dataKey}
              dataKey={s.dataKey}
              name={s.label}
              fill={s.color}
              stackId={stacked ? '1' : undefined}
              isAnimationActive={isAnimationActive}
              radius={layout === 'horizontal' ? [4, 4, 0, 0] : [0, 4, 4, 0]}
            />
          ))}
        </BarChartEngine>
      </ResponsiveContainer>
    </div>
  );
};

export default React.memo(BarChart);
