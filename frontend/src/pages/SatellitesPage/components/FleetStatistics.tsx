import React, { useMemo } from 'react';
import { PieChart, Battery, Thermometer, Radio } from 'lucide-react';
import { GlassCard } from '@/components/ui';
import { useMission } from '@/contexts/MissionContext';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { FLEET_SECTION_TITLES } from '../constants';

const FleetStatistics: React.FC = () => {
  const { satellites } = useMission();
  const { telemetry } = useTelemetry();

  // Compute breakdown ratios
  const orbitBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    satellites.forEach((sat) => {
      counts[sat.orbit_type] = (counts[sat.orbit_type] || 0) + 1;
    });
    return counts;
  }, [satellites]);

  const typeBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    satellites.forEach((sat) => {
      counts[sat.satellite_type] = (counts[sat.satellite_type] || 0) + 1;
    });
    return counts;
  }, [satellites]);

  return (
    <section className="fleet-section" aria-label={FLEET_SECTION_TITLES.statistics}>
      <div className="fleet-section-header">
        <span className="section-icon">
          <PieChart size={18} />
        </span>
        <h2>{FLEET_SECTION_TITLES.statistics}</h2>
      </div>

      <div className="fleet-stats-grid">
        {/* Card 1: Constellation Orbit Breakdown */}
        <GlassCard variant="default">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--color-accent-blue)', fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', textTransform: 'uppercase' }}>
              <PieChart size={16} /> Orbit Shells
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
              {Object.entries(orbitBreakdown).map(([orbit, count]) => (
                <div key={orbit} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)' }}>
                  <span style={{ color: 'var(--color-text-tertiary)' }}>{orbit}</span>
                  <span style={{ fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-primary)' }}>
                    {count} ({((count / Math.max(1, satellites.length)) * 100).toFixed(0)}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>

        {/* Card 2: Mission Type Ratios */}
        <GlassCard variant="default">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--color-accent-purple)', fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', textTransform: 'uppercase' }}>
              <PieChart size={16} /> Payload Missions
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
              {Object.entries(typeBreakdown).map(([typeKey, count]) => (
                <div key={typeKey} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)' }}>
                  <span style={{ color: 'var(--color-text-tertiary)' }}>{typeKey.replace('_', ' ')}</span>
                  <span style={{ fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-primary)' }}>
                    {count} ({((count / Math.max(1, satellites.length)) * 100).toFixed(0)}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>

        {/* Card 3: Fleet Power & Thermal Profile */}
        <GlassCard variant="default">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--color-accent-amber)', fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', textTransform: 'uppercase' }}>
              <Battery size={16} /> Energy & Thermal
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)' }}>
                <span style={{ color: 'var(--color-text-tertiary)' }}>Avg Battery Charge</span>
                <span style={{ fontFamily: 'var(--font-family-mono)', color: 'var(--color-accent-green)' }}>
                  {telemetry?.battery ?? 82}%
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)' }}>
                <span style={{ color: 'var(--color-text-tertiary)' }}>Avg Bus Voltage</span>
                <span style={{ fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-primary)' }}>
                  {telemetry?.voltage.toFixed(1) ?? 28.4} V
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)' }}>
                <span style={{ color: 'var(--color-text-tertiary)' }}>Avg Core Temperature</span>
                <span style={{ fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-primary)' }}>
                  {telemetry?.temperature.toFixed(1) ?? 21.4} °C
                </span>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Card 4: RF Link & Ground Coverage */}
        <GlassCard variant="default">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--color-accent-green)', fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', textTransform: 'uppercase' }}>
              <Radio size={16} /> Link Coverage
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)' }}>
                <span style={{ color: 'var(--color-text-tertiary)' }}>Mean Signal Strength</span>
                <span style={{ fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-primary)' }}>
                  {telemetry?.signal_strength ?? 88} dBm
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)' }}>
                <span style={{ color: 'var(--color-text-tertiary)' }}>Active Tracking Stations</span>
                <span style={{ fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-primary)' }}>
                  3 Nodes
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)' }}>
                <span style={{ color: 'var(--color-text-tertiary)' }}>Daily Pass Duration</span>
                <span style={{ fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-primary)' }}>
                  14.2 Hours
                </span>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
};

export default React.memo(FleetStatistics);
