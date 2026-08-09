import React from 'react';
import { HeartPulse, Clock, Battery, Thermometer, Signal, ShieldCheck } from 'lucide-react';
import { MetricCard, MetricGrid } from '@/components/ui';
import { Sparkline } from '@/components/charts';
import type { SimulationImpactAnalysis } from '../types';
import { SIMULATION_SECTION_TITLES } from '../constants';

interface ScenarioKPIOverviewProps {
  impact: SimulationImpactAnalysis;
  simulatedHealthSparkline: number[];
}

const ScenarioKPIOverview: React.FC<ScenarioKPIOverviewProps> = ({
  impact,
  simulatedHealthSparkline,
}) => {
  return (
    <section className="sim-section" aria-label={SIMULATION_SECTION_TITLES.kpi}>
      <div className="sim-section-header">
        <span className="section-icon">
          <HeartPulse size={18} />
        </span>
        <h2>{SIMULATION_SECTION_TITLES.kpi}</h2>
      </div>

      <MetricGrid>
        <MetricCard
          icon={<HeartPulse size={20} />}
          label="Baseline vs Simulated Health"
          value={impact.simulatedHealthScore}
          unit="%"
          status={impact.riskSeverity}
          trend={impact.simulatedHealthScore < impact.baselineHealthScore ? 'down' : 'stable'}
          decimals={1}
          sparkline={
            simulatedHealthSparkline.length > 2 ? (
              <Sparkline
                data={simulatedHealthSparkline}
                color={impact.simulatedHealthScore < 60 ? 'var(--color-accent-red)' : 'var(--color-accent-blue)'}
              />
            ) : undefined
          }
        />

        <MetricCard
          icon={<Clock size={20} />}
          label="Survivability Horizon"
          value={impact.survivabilityHorizonHours}
          unit="hours"
          status={impact.survivabilityHorizonHours < 48 ? 'CRITICAL' : impact.survivabilityHorizonHours < 200 ? 'WARNING' : 'ONLINE'}
          trend="stable"
          decimals={0}
        />

        <MetricCard
          icon={<Battery size={20} />}
          label="Projected Min Battery SOC"
          value={impact.minBatterySocPercent}
          unit="%"
          status={impact.minBatterySocPercent < 30 ? 'CRITICAL' : impact.minBatterySocPercent < 50 ? 'WARNING' : 'ONLINE'}
          trend="down"
          decimals={1}
        />

        <MetricCard
          icon={<Thermometer size={20} />}
          label="Peak Simulated Temp"
          value={impact.maxThermalSpikeCelsius}
          unit="°C"
          status={impact.maxThermalSpikeCelsius > 40 ? 'CRITICAL' : impact.maxThermalSpikeCelsius > 30 ? 'WARNING' : 'ONLINE'}
          trend="up"
          decimals={1}
        />

        <MetricCard
          icon={<Signal size={20} />}
          label="Downlink Data Loss Risk"
          value={impact.downlinkDataLossGb}
          unit="GB"
          status={impact.downlinkDataLossGb > 10 ? 'WARNING' : 'ONLINE'}
          trend="stable"
          decimals={1}
        />

        <MetricCard
          icon={<ShieldCheck size={20} />}
          label="Recovery SOP Success Rate"
          value={impact.recoveryProbabilityPercent}
          unit="%"
          status={impact.recoveryProbabilityPercent >= 80 ? 'ONLINE' : impact.recoveryProbabilityPercent >= 50 ? 'WARNING' : 'CRITICAL'}
          trend="up"
          decimals={0}
        />
      </MetricGrid>
    </section>
  );
};

export default React.memo(ScenarioKPIOverview);
