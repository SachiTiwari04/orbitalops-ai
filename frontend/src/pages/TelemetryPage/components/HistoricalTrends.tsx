import React, { useState, useMemo } from 'react';
import { TrendingUp } from 'lucide-react';
import { ChartContainer, LineChart, AreaChart, ChartToolbar, TimeRangeSelector } from '@/components/charts';
import type { TimeRangeOption, TimeSeriesPoint } from '@/components/charts';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { CHART_DEFINITIONS, SECTION_TITLES } from '../constants';

/**
 * Time formatting utility for the X-axis
 */
const formatTime = (timeStr: string | number) => {
  if (!timeStr) return '';
  return new Date(timeStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

/**
 * HistoricalTrends
 *
 * Renders DS-2 chart components for key satellite metrics fed by TelemetryContext history.
 * Supports selectable history time ranges (1m, 5m, 30m, 1h) and live data updates.
 */
const HistoricalTrends: React.FC = () => {
  const { history } = useTelemetry();
  const [timeRange, setTimeRange] = useState<TimeRangeOption>('5m');

  // Transform and filter TelemetryHistoryPoint[] into TimeSeriesPoint[] based on selected time range
  const chartData = useMemo(() => {
    if (!history || history.length === 0) return [];

    const enriched = history.map((point) => ({
      ...point,
      power: parseFloat((point.voltage * point.current).toFixed(1)),
    }));

    // Find latest timestamp in the series to calculate window cutoff safely
    const lastPoint = enriched[enriched.length - 1];
    const latestTimestamp = lastPoint ? new Date(lastPoint.timestamp).getTime() : Date.now();

    let durationMs = 5 * 60 * 1000;
    if (timeRange === '1m') durationMs = 1 * 60 * 1000;
    else if (timeRange === '5m') durationMs = 5 * 60 * 1000;
    else if (timeRange === '30m') durationMs = 30 * 60 * 1000;
    else if (timeRange === '1h') durationMs = 60 * 60 * 1000;

    const cutoff = latestTimestamp - durationMs;
    const filtered = enriched.filter(
      (point) => new Date(point.timestamp).getTime() >= cutoff
    );

    return (filtered.length > 0 ? filtered : enriched) as unknown as TimeSeriesPoint[];
  }, [history, timeRange]);

  const isEmpty = chartData.length === 0;

  return (
    <section
      className="telemetry-section"
      aria-label={SECTION_TITLES.historicalTrends}
    >
      <div className="telemetry-section-header">
        <div className="telemetry-section-title">
          <span className="section-icon">
            <TrendingUp size={18} />
          </span>
          <h2>{SECTION_TITLES.historicalTrends}</h2>
        </div>
        <TimeRangeSelector
          selected={timeRange}
          onChange={setTimeRange}
          options={['1m', '5m', '30m', '1h']}
        />
      </div>

      <div className="trends-grid">
        {CHART_DEFINITIONS.map((chart) => {
          // Battery Trend uses AreaChart (Green line + Area fill) per spec.
          // Temperature, Signal Strength, and Power Consumption use LineChart.
          const isArea = chart.key === 'battery';

          const seriesConfig = [
            {
              dataKey: chart.dataKey,
              label: chart.title.replace(' Trend', ''),
              color: chart.color,
            },
          ];

          const xAxisConfig = {
            tickFormatter: formatTime,
          };

          const toolbar = <ChartToolbar rightSlot={chart.icon} />;

          return (
            <ChartContainer
              key={chart.key}
              title={chart.title}
              subtitle={chart.subtitle}
              toolbar={toolbar}
              status={isEmpty ? 'empty' : undefined}
              statusMessage="No historical telemetry available"
            >
              <div className="historical-chart-box">
                {isArea ? (
                  <AreaChart
                    data={chartData}
                    series={seriesConfig}
                    xAxis={xAxisConfig}
                    animate={false}
                  />
                ) : (
                  <LineChart
                    data={chartData}
                    series={seriesConfig}
                    xAxis={xAxisConfig}
                    animate={false}
                  />
                )}
              </div>
            </ChartContainer>
          );
        })}
      </div>
    </section>
  );
};

export default React.memo(HistoricalTrends);
