import React, { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import { ChartContainer, AreaChart, GaugeChart, ChartToolbar } from '@/components/charts';
import type { TimeSeriesPoint } from '@/components/charts';
import type { SimulatedTelemetryPoint, SimulationImpactAnalysis } from '../types';
import { SIMULATION_SECTION_TITLES } from '../constants';

interface TradeOffDashboardProps {
  simulatedPoints: SimulatedTelemetryPoint[];
  impact: SimulationImpactAnalysis;
}

const TradeOffDashboard: React.FC<TradeOffDashboardProps> = ({
  simulatedPoints,
  impact,
}) => {
  const powerData = useMemo<TimeSeriesPoint[]>(() => {
    return simulatedPoints.map((pt) => ({
      timestamp: pt.timestamp,
      simulatedVoltage: pt.simulatedVoltage,
      simulatedSignal: pt.simulatedSignal,
    })) as unknown as TimeSeriesPoint[];
  }, [simulatedPoints]);

  const seriesConfig = [
    {
      dataKey: 'simulatedVoltage',
      label: 'Bus Voltage (V)',
      color: 'var(--color-accent-blue)',
      strokeWidth: 2,
    },
    {
      dataKey: 'simulatedSignal',
      label: 'RF Signal Link (dBm)',
      color: 'var(--color-accent-purple)',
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
    <section className="sim-section" aria-label={SIMULATION_SECTION_TITLES.tradeoff}>
      <div className="sim-section-header">
        <span className="section-icon">
          <BarChart3 size={18} />
        </span>
        <h2>{SIMULATION_SECTION_TITLES.tradeoff}</h2>
      </div>

      <div className="sim-charts-grid">
        {/* Voltage & Signal Trade-off Chart */}
        <ChartContainer
          title="Electrical & RF Subsystem Trade-Off Profile"
          subtitle="Bus voltage stability vs RF transmit power margin"
          toolbar={<ChartToolbar rightSlot={<span style={{ fontSize: '11px', color: 'var(--color-accent-blue)' }}>Simulated Orbit</span>} />}
        >
          <div style={{ height: '240px', width: '100%' }}>
            <AreaChart
              data={powerData}
              series={seriesConfig}
              xAxis={{ tickFormatter: formatXAxis }}
              showLegend
            />
          </div>
        </ChartContainer>

        {/* Post-Recovery Risk Reduction Gauge */}
        <ChartContainer
          title="Post-Recovery Survivability Index"
          subtitle="Estimated mission success probability after executing SOP checklist"
          toolbar={<ChartToolbar rightSlot={<span style={{ fontSize: '11px', color: 'var(--color-accent-green)' }}>Target: &gt;80%</span>} />}
        >
          <div style={{ height: '240px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <GaugeChart
              value={impact.recoveryProbabilityPercent}
              min={0}
              max={100}
              label="SOP Recovery Margin"
              unit="%"
              baseColor="var(--color-accent-green)"
              thresholds={[
                { value: 0, color: 'var(--color-accent-red)' },
                { value: 50, color: 'var(--color-accent-amber)' },
                { value: 80, color: 'var(--color-accent-green)' },
              ]}
            />
          </div>
        </ChartContainer>
      </div>
    </section>
  );
};

export default React.memo(TradeOffDashboard);
