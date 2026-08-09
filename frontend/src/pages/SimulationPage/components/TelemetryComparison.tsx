import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { ChartContainer, AreaChart, ChartToolbar } from '@/components/charts';
import type { TimeSeriesPoint } from '@/components/charts';
import type { SimulatedTelemetryPoint } from '../types';
import { SIMULATION_SECTION_TITLES } from '../constants';

interface TelemetryComparisonProps {
  simulatedPoints: SimulatedTelemetryPoint[];
}

const TelemetryComparison: React.FC<TelemetryComparisonProps> = ({
  simulatedPoints,
}) => {
  const chartData = useMemo<TimeSeriesPoint[]>(() => {
    return simulatedPoints.map((pt) => ({
      timestamp: pt.timestamp,
      actualBattery: pt.actualBattery,
      simulatedBattery: pt.simulatedBattery,
      actualTemp: pt.actualTemperature,
      simulatedTemp: pt.simulatedTemperature,
    })) as unknown as TimeSeriesPoint[];
  }, [simulatedPoints]);

  const seriesConfig = [
    {
      dataKey: 'actualBattery',
      label: 'Actual Battery SOC (%)',
      color: 'var(--color-accent-green)',
      strokeWidth: 2,
    },
    {
      dataKey: 'simulatedBattery',
      label: 'Simulated Battery SOC (%)',
      color: 'var(--color-accent-amber)',
      strokeWidth: 2,
    },
  ];

  const formatXAxis = (tickItem: string | number) => {
    try {
      const d = new Date(tickItem);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return String(tickItem);
    }
  };

  return (
    <section className="sim-section" aria-label={SIMULATION_SECTION_TITLES.telemetryComparison}>
      <div className="sim-section-header">
        <span className="section-icon">
          <Activity size={18} />
        </span>
        <h2>{SIMULATION_SECTION_TITLES.telemetryComparison}</h2>
      </div>

      <ChartContainer
        title="Actual vs Simulated Battery Depletion Profile"
        subtitle="Forward 24-hour comparative trajectory mapping baseline telemetry against What-If scenario"
        toolbar={<ChartToolbar rightSlot={<span style={{ fontSize: '11px', color: 'var(--color-accent-blue)' }}>24-Hour Orbital Horizon</span>} />}
      >
        <div style={{ height: '300px', width: '100%' }}>
          <AreaChart
            data={chartData}
            series={seriesConfig}
            xAxis={{ tickFormatter: formatXAxis }}
            showLegend
          />
        </div>
      </ChartContainer>
    </section>
  );
};

export default React.memo(TelemetryComparison);
