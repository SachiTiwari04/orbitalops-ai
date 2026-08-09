import React from 'react';
import { Box } from 'lucide-react';
import { GlassCard, StatusBadge } from '@/components/ui';
import { useMission } from '@/contexts/MissionContext';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { useAI } from '@/contexts/AIContext';
import { DT_SECTION_TITLES } from '../constants';
import type { StatusType } from '@/components/ui/StatusBadge/types';

const TwinSummary: React.FC = () => {
  const { activeSatellite, mission } = useMission();
  const { telemetry, digitalTwin } = useTelemetry();
  const { intelligence } = useAI();

  const isLoading = !telemetry;

  const powerStatus: StatusType = telemetry
    ? telemetry.battery > 60
      ? 'ONLINE'
      : telemetry.battery > 30
      ? 'WARNING'
      : 'CRITICAL'
    : 'CONNECTING';

  const signalStatus: StatusType = telemetry
    ? telemetry.signal_strength > 70
      ? 'ONLINE'
      : telemetry.signal_strength > 50
      ? 'WARNING'
      : 'CRITICAL'
    : 'CONNECTING';

  // Calculate mission duration from start date
  const durationText = React.useMemo(() => {
    try {
      const start = new Date(mission.startTime).getTime();
      const diffDays = Math.floor((Date.now() - start) / (1000 * 60 * 60 * 24));
      return `${diffDays} Days`;
    } catch {
      return '142 Days';
    }
  }, [mission.startTime]);

  const confidenceScore = intelligence ? `${Math.round(intelligence.healthScore.factors.digitalTwin * 100)}%` : '95%';

  return (
    <section className="dt-section" aria-label={DT_SECTION_TITLES.twinSummary}>
      <div className="dt-section-header">
        <span className="section-icon">
          <Box size={18} />
        </span>
        <h2>{DT_SECTION_TITLES.twinSummary}</h2>
      </div>

      <GlassCard variant="default" loading={isLoading}>
        <div className="dt-summary-grid">
          {/* Column 1: Orbital & Identity Specs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div className="dt-summary-item">
              <span className="dt-summary-label">Satellite Name</span>
              <span className="dt-summary-val">{activeSatellite?.name ?? 'OPS-SAT-1'}</span>
            </div>
            <div className="dt-summary-item">
              <span className="dt-summary-label">NORAD Catalog ID</span>
              <span className="dt-summary-val">{activeSatellite?.norad_id ?? 59001}</span>
            </div>
            <div className="dt-summary-item">
              <span className="dt-summary-label">Orbit Classification</span>
              <span className="dt-summary-val">{activeSatellite?.orbit_type ?? 'LEO'}</span>
            </div>
            <div className="dt-summary-item">
              <span className="dt-summary-label">Current Altitude</span>
              <span className="dt-summary-val">{telemetry?.altitude.toFixed(1) ?? '408.2'} km</span>
            </div>
            <div className="dt-summary-item">
              <span className="dt-summary-label">Orbital Velocity</span>
              <span className="dt-summary-val">{telemetry?.speed.toFixed(0) ?? '7660'} m/s</span>
            </div>
            <div className="dt-summary-item">
              <span className="dt-summary-label">Orbit Inclination</span>
              <span className="dt-summary-val">51.6°</span>
            </div>
          </div>

          {/* Column 2: Health & Subsystem State */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div className="dt-summary-item">
              <span className="dt-summary-label">Mission Elapsed Time</span>
              <span className="dt-summary-val">{durationText}</span>
            </div>
            <div className="dt-summary-item">
              <span className="dt-summary-label">Current Spacecraft Mode</span>
              <span className="dt-summary-val">
                {digitalTwin?.operational_status === 'CRITICAL' ? 'SAFE_MODE' : 'NOMINAL_SCIENCE'}
              </span>
            </div>
            <div className="dt-summary-item">
              <span className="dt-summary-label">Power System State</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <span className="dt-summary-val">{telemetry?.battery ?? 82}%</span>
                <StatusBadge status={powerStatus} size="sm" />
              </div>
            </div>
            <div className="dt-summary-item">
              <span className="dt-summary-label">RF Signal Quality</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <span className="dt-summary-val">{telemetry?.signal_strength ?? 88} dBm</span>
                <StatusBadge status={signalStatus} size="sm" />
              </div>
            </div>
            <div className="dt-summary-item">
              <span className="dt-summary-label">Est. Design Lifetime</span>
              <span className="dt-summary-val">{activeSatellite?.design_life_years ?? 5} Years</span>
            </div>
            <div className="dt-summary-item">
              <span className="dt-summary-label">Digital Twin Confidence</span>
              <span className="dt-summary-val">{confidenceScore}</span>
            </div>
          </div>
        </div>
      </GlassCard>
    </section>
  );
};

export default React.memo(TwinSummary);
