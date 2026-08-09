import React from 'react';
import { Brain, AlertTriangle, ShieldCheck } from 'lucide-react';
import { GlassCard, StatusBadge } from '@/components/ui';
import type { SimulationImpactAnalysis } from '../types';
import { SIMULATION_SECTION_TITLES } from '../constants';

interface AIImpactAnalysisProps {
  impact: SimulationImpactAnalysis;
}

const AIImpactAnalysis: React.FC<AIImpactAnalysisProps> = ({ impact }) => {
  return (
    <section className="sim-section" aria-label={SIMULATION_SECTION_TITLES.aiImpact}>
      <div className="sim-section-header">
        <span className="section-icon">
          <Brain size={18} />
        </span>
        <h2>{SIMULATION_SECTION_TITLES.aiImpact}</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
        {/* Primary Cascade Card */}
        <GlassCard variant="interactive">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 'var(--font-size-md)', color: 'var(--color-accent-blue)' }}>
                Primary Failure Cascade Path
              </h3>
              <StatusBadge status={impact.riskSeverity} label={`SEVERITY: ${impact.riskSeverity}`} />
            </div>

            <div style={{ padding: 'var(--space-3)', background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-primary)', lineHeight: 'var(--line-height-relaxed)' }}>
              <strong style={{ color: 'var(--color-accent-amber)' }}>AI Cascade Diagnostic: </strong>
              {impact.primaryFailureCascade}
            </div>

            <div className="gs-detail-grid">
              <div className="gs-detail-item">
                <span className="gs-detail-lbl">Critical Failure Horizon</span>
                <span className="gs-detail-val" style={{ color: 'var(--color-accent-red)' }}>
                  T-{impact.survivabilityHorizonHours} Hours
                </span>
              </div>
              <div className="gs-detail-item">
                <span className="gs-detail-lbl">Health Degradation Delta</span>
                <span className="gs-detail-val" style={{ color: 'var(--color-accent-amber)' }}>
                  -{(impact.baselineHealthScore - impact.simulatedHealthScore).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Secondary Hazards Card */}
        <GlassCard variant="default">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <h3 style={{ margin: 0, fontSize: 'var(--font-size-md)', color: 'var(--color-accent-blue)' }}>
              Secondary Subsystem Degradation Hazards
            </h3>

            {impact.secondaryHazards.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {impact.secondaryHazards.map((haz, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 'var(--space-2) var(--space-3)',
                      background: 'rgba(255, 170, 0, 0.04)',
                      borderLeft: '3px solid var(--color-accent-amber)',
                      borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
                      fontSize: 'var(--font-size-xs)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <strong>Hazard #{idx + 1}:</strong> {haz}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: 'var(--space-3)', background: 'rgba(0, 255, 136, 0.04)', borderLeft: '3px solid var(--color-accent-green)', borderRadius: '0 var(--radius-sm) var(--radius-sm) 0', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-primary)' }}>
                No secondary subsystem hazards identified under current scenario parameters.
              </div>
            )}
          </div>
        </GlassCard>
      </div>
    </section>
  );
};

export default React.memo(AIImpactAnalysis);
