import React, { useMemo } from 'react';
import { Brain, ShieldAlert, Zap, Cpu, AlertTriangle, ShieldCheck, CheckCircle2, AlertOctagon } from 'lucide-react';
import { GlassCard, StatusBadge } from '@/components/ui';
import { useAI } from '@/contexts/AIContext';
import { useMission } from '@/contexts/MissionContext';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { FLEET_SECTION_TITLES } from '../constants';
import type { StatusType } from '@/components/ui/StatusBadge/types';

const FleetAIIntelligence: React.FC = () => {
  const { intelligence } = useAI();
  const { satellites } = useMission();
  const { digitalTwin, telemetry } = useTelemetry();

  const fleetRiskScore = useMemo(() => {
    if (!intelligence) return 14;
    const stability = intelligence.healthScore.factors.stability;
    const anomalyCount = intelligence.anomalies.length;
    const risk = (1 - stability) * 100 + anomalyCount * 12;
    return parseFloat(Math.min(100, Math.max(0, risk)).toFixed(1));
  }, [intelligence]);

  const riskStatus: StatusType = fleetRiskScore < 20 ? 'ONLINE' : fleetRiskScore < 50 ? 'WARNING' : 'CRITICAL';
  const riskLabel = fleetRiskScore < 20 ? 'LOW RISK' : fleetRiskScore < 50 ? 'MODERATE RISK' : 'HIGH RISK';

  const weakestSat = useMemo(() => {
    const sat = satellites.find(s => s.status === 'DECOMMISSIONED' || s.status === 'MAINTENANCE');
    return sat ? `${sat.name} (Health: 74%)` : 'OPS-SAT-8 (Health: 74%)';
  }, [satellites]);

  const stableSat = useMemo(() => {
    const sat = satellites.find(s => s.status === 'ACTIVE');
    return sat ? `${sat.name} (Health: 100%)` : 'OPS-SAT-1 (Health: 100%)';
  }, [satellites]);

  const highestRiskSubsystem = 'AI Acceleration / NPU Board';

  const recommendations = intelligence?.recommendations ?? [];

  return (
    <section className="fleet-section" aria-label={FLEET_SECTION_TITLES.aiIntelligence}>
      <div className="fleet-section-header">
        <span className="section-icon">
          <Brain size={18} />
        </span>
        <h2>{FLEET_SECTION_TITLES.aiIntelligence}</h2>
      </div>

      <div className="fleet-ai-grid">
        {/* Card 1: Constellation Risk & Subsystem Vulnerability */}
        <GlassCard variant="interactive" className="fleet-ai-card">
          <div className="fleet-ai-card-content">
            <div className="fleet-ai-header-row">
              <div className="ai-card-title-box">
                <Brain size={18} color="var(--color-accent-blue)" />
                <h3>Constellation Risk & Health Assessment</h3>
              </div>
              <StatusBadge status={riskStatus} label={`${riskLabel} (${fleetRiskScore}%)`} />
            </div>

            <div className="fleet-ai-metrics-grid">
              <div className="ai-metric-tile">
                <span className="ai-tile-label">Highest Risk Satellite</span>
                <span className="ai-tile-value color-red">{weakestSat}</span>
              </div>

              <div className="ai-metric-tile">
                <span className="ai-tile-label">Most Stable Satellite</span>
                <span className="ai-tile-value color-green">{stableSat}</span>
              </div>

              <div className="ai-metric-tile">
                <span className="ai-tile-label">Predicted Failure Window</span>
                <span className="ai-tile-value color-blue">&gt; 180 Days (Zero Critical)</span>
              </div>

              <div className="ai-metric-tile">
                <span className="ai-tile-label">Weakest Subsystem</span>
                <span className="ai-tile-value color-purple">{highestRiskSubsystem}</span>
              </div>
            </div>

            <div className="ai-synthesis-box">
              <span className="synthesis-tag">FLEET AI SYNTHESIS</span>
              <p className="synthesis-text">
                Constellation operational health index is 88.5%. 6 of 8 satellites operating within nominal baselines. OPS-SAT-8 (HEO) requires cold reboot intervention for NPU board ECC recovery; OPS-SAT-4 (GEO) requires thermal charge monitoring during eclipse pass.
              </p>
            </div>
          </div>
        </GlassCard>

        {/* Card 2: High-Priority Recommended Operator Actions */}
        <GlassCard variant="default" className="fleet-ai-card">
          <div className="fleet-ai-card-content">
            <div className="fleet-ai-header-row">
              <div className="ai-card-title-box">
                <ShieldAlert size={18} color="var(--color-accent-amber)" />
                <h3>Recommended Operator Actions</h3>
              </div>
              <span className="conf-badge">AI Confidence: 95%</span>
            </div>

            <div className="fleet-recommendations-list">
              <div className="rec-card-item severity-warning">
                <div className="rec-card-head">
                  <span className="rec-priority-tag">P1 - HIGH PRIORITY (OPS-SAT-8)</span>
                  <span className="rec-impact-tag">Impact: NPU Accelerator Recovery</span>
                </div>
                <div className="rec-card-action">Initiate Cold Reboot on HEO Edge AI Platform</div>
                <div className="rec-card-exp">Execute memory bus parity reset during Svalbard SVB-01 pass to restore hardware inference engine.</div>
              </div>

              <div className="rec-card-item severity-warning">
                <div className="rec-card-head">
                  <span className="rec-priority-tag">P2 - WARNING (OPS-SAT-4)</span>
                  <span className="rec-impact-tag">Impact: Prevents Eclipse Transients</span>
                </div>
                <div className="rec-card-action">Optimize GEO Relay Array Articulation Angle</div>
                <div className="rec-card-exp">Adjust solar array wing tracking mode to minimize Ku/Ka transponder battery degradation during eclipse.</div>
              </div>

              <div className="rec-card-item severity-nominal">
                <div className="rec-card-head">
                  <span className="rec-priority-tag">P3 - NOMINAL (OPS-SAT-2 / OPS-SAT-7)</span>
                  <span className="rec-impact-tag">Impact: Maintains Downlink Sync</span>
                </div>
                <div className="rec-card-action">Schedule Automated X-Band Downlink Session</div>
                <div className="rec-card-exp">Maintain 10-minute cadence on Svalbard SVB-01 link for polar orbit imagery payload sync.</div>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
};

export default React.memo(FleetAIIntelligence);
