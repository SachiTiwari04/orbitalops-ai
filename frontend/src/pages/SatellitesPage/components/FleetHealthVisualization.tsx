import React, { useMemo } from 'react';
import { BarChart3, CheckCircle2, AlertTriangle, AlertOctagon, Activity, Radio, ShieldCheck } from 'lucide-react';
import { ChartContainer, BarChart, GaugeChart, ChartToolbar } from '@/components/charts';
import type { TimeSeriesPoint } from '@/components/charts';
import { useMission } from '@/contexts/MissionContext';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { FLEET_SECTION_TITLES } from '../constants';

const FleetHealthVisualization: React.FC = () => {
  const { satellites } = useMission();
  const { digitalTwin } = useTelemetry();

  // Compute Orbit Type Distribution
  const orbitDistributionData = useMemo<TimeSeriesPoint[]>(() => {
    const counts: Record<string, number> = {
      LEO: 0,
      MEO: 0,
      GEO: 0,
      SSO: 0,
      HEO: 0,
      POLAR: 0,
    };

    if (satellites) {
      satellites.forEach((sat) => {
        let orbit = sat.orbit_type ? String(sat.orbit_type).toUpperCase() : 'LEO';
        if (orbit === 'SUN_SYNCHRONOUS') orbit = 'SSO';
        counts[orbit] = (counts[orbit] ?? 0) + 1;
      });
    }

    return Object.entries(counts).map(([orbit, count]) => ({
      timestamp: orbit,
      count,
    })) as unknown as TimeSeriesPoint[];
  }, [satellites]);

  const orbitSeries = [
    {
      dataKey: 'count',
      label: 'Satellites per Orbit',
      color: 'var(--color-accent-blue)',
    },
  ];

  const avgFleetHealth = digitalTwin?.health_score ?? 88.5;

  const healthyCount = useMemo(() => satellites.filter(s => s.status === 'ACTIVE').length, [satellites]);
  const warningCount = useMemo(() => satellites.filter(s => s.status === 'MAINTENANCE').length, [satellites]);
  const criticalCount = useMemo(() => satellites.filter(s => s.status === 'DECOMMISSIONED' || s.status === 'INACTIVE').length, [satellites]);

  return (
    <section className="fleet-section fleet-health-visualization-section" aria-label={FLEET_SECTION_TITLES.visualization}>
      <div className="fleet-section-header">
        <span className="section-icon">
          <BarChart3 size={18} />
        </span>
        <h2>{FLEET_SECTION_TITLES.visualization}</h2>
      </div>

      <div className="fleet-charts-grid">
        {/* Orbit Distribution BarChart */}
        <ChartContainer
          title="Orbit Type Constellation Distribution"
          subtitle="Count of deployed satellites across orbital shells"
          toolbar={<ChartToolbar rightSlot={<span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>Total Units: {satellites.length}</span>} />}
        >
          <div className="fleet-chart-wrapper">
            <BarChart
              data={orbitDistributionData}
              series={orbitSeries}
            />
          </div>
        </ChartContainer>

        {/* Fleet Health Summary Card */}
        <ChartContainer
          title="Constellation Average Health Score"
          subtitle="Normalized fleet-wide Digital Twin operational health index"
        >
          <div className="fleet-health-card-body">
            {/* Enlarged Gauge Display */}
            <div className="fleet-gauge-container">
              <GaugeChart
                value={parseFloat(avgFleetHealth.toFixed(1))}
                min={0}
                max={100}
                label="Fleet Health Index"
                unit="%"
                baseColor="var(--color-accent-green)"
                thresholds={[
                  { value: 0, color: 'var(--color-accent-red)' },
                  { value: 60, color: 'var(--color-accent-amber)' },
                  { value: 80, color: 'var(--color-accent-green)' },
                ]}
              />
              <div className="nominal-threshold-badge">
                <ShieldCheck size={13} color="var(--color-accent-green)" />
                <span>Nominal Threshold: &ge; 80%</span>
              </div>
            </div>

            {/* Compact Fleet KPI Summary Rows */}
            <div className="fleet-kpi-rows-grid">
              <div className="fleet-kpi-row">
                <span className="kpi-row-label">
                  <CheckCircle2 size={13} color="var(--color-accent-green)" /> Healthy Satellites
                </span>
                <span className="kpi-row-value color-green">{healthyCount} Units</span>
              </div>

              <div className="fleet-kpi-row">
                <span className="kpi-row-label">
                  <AlertTriangle size={13} color="var(--color-accent-amber)" /> Warning Satellites
                </span>
                <span className="kpi-row-value color-amber">{warningCount} Units</span>
              </div>

              <div className="fleet-kpi-row">
                <span className="kpi-row-label">
                  <AlertOctagon size={13} color="var(--color-accent-red)" /> Critical Satellites
                </span>
                <span className="kpi-row-value color-red">{criticalCount} Units</span>
              </div>

              <div className="fleet-kpi-row">
                <span className="kpi-row-label">
                  <Activity size={13} color="var(--color-accent-blue)" /> Fleet Availability
                </span>
                <span className="kpi-row-value">98.6%</span>
              </div>

              <div className="fleet-kpi-row">
                <span className="kpi-row-label">
                  <ShieldCheck size={13} color="var(--color-accent-cyan)" /> Digital Twin Avg
                </span>
                <span className="kpi-row-value">{avgFleetHealth.toFixed(1)}%</span>
              </div>

              <div className="fleet-kpi-row">
                <span className="kpi-row-label">
                  <Radio size={13} color="var(--color-accent-purple)" /> Ground Link Availability
                </span>
                <span className="kpi-row-value">99.2%</span>
              </div>
            </div>
          </div>
        </ChartContainer>
      </div>
    </section>
  );
};

export default React.memo(FleetHealthVisualization);
