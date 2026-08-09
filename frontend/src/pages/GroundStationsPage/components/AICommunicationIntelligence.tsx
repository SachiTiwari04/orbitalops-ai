import React, { useMemo } from 'react';
import { Brain, Radio, ArrowRightLeft, ShieldAlert } from 'lucide-react';
import { GlassCard, StatusBadge } from '@/components/ui';
import { useAI } from '@/contexts/AIContext';
import { GS_SECTION_TITLES } from '../constants';
import type { GroundStation } from '@/types';
import type { StatusType } from '@/components/ui/StatusBadge/types';

interface AICommunicationIntelligenceProps {
  stations: GroundStation[];
}

const AICommunicationIntelligence: React.FC<AICommunicationIntelligenceProps> = ({ stations }) => {
  const { intelligence } = useAI();

  const bestStation = stations.length > 0 ? `${stations[0]!.name} (${stations[0]!.code})` : 'Houston Operations (HOU-01)';
  const congestedStation = stations.length > 1 ? `${stations[1]!.name} (${stations[1]!.code})` : 'Bangalore (BLR-01)';

  const commRiskScore = useMemo(() => {
    if (!intelligence) return 12.4;
    const signalFactor = (1 - intelligence.healthScore.factors.signal) * 100;
    return parseFloat(Math.min(100, Math.max(0, signalFactor)).toFixed(1));
  }, [intelligence]);

  const riskStatus: StatusType = commRiskScore < 20 ? 'ONLINE' : commRiskScore < 50 ? 'WARNING' : 'CRITICAL';

  return (
    <section className="gs-section" aria-label={GS_SECTION_TITLES.aiIntelligence}>
      <div className="gs-section-header">
        <span className="section-icon">
          <Brain size={18} />
        </span>
        <h2>{GS_SECTION_TITLES.aiIntelligence}</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
        {/* Left Column: AI Communication Risk & Best Station */}
        <GlassCard variant="interactive">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 'var(--font-size-md)', color: 'var(--color-accent-blue)' }}>
                RF Link Risk & Optimal Routing
              </h3>
              <StatusBadge status={riskStatus} label={`LINK RISK: ${commRiskScore}%`} />
            </div>

            <div className="gs-detail-grid">
              <div className="gs-detail-item">
                <span className="gs-detail-lbl">Optimal Tracking Station</span>
                <span className="gs-detail-val" style={{ color: 'var(--color-accent-green)' }}>{bestStation}</span>
              </div>
              <div className="gs-detail-item">
                <span className="gs-detail-lbl">Congested Station Node</span>
                <span className="gs-detail-val" style={{ color: 'var(--color-accent-amber)' }}>{congestedStation}</span>
              </div>
              <div className="gs-detail-item">
                <span className="gs-detail-lbl">Atmospheric Loss Penalty</span>
                <span className="gs-detail-val">-0.4 dBm</span>
              </div>
              <div className="gs-detail-item">
                <span className="gs-detail-lbl">Handover Window</span>
                <span className="gs-detail-val">In 14 Minutes</span>
              </div>
            </div>

            <div style={{ padding: 'var(--space-3)', background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', lineHeight: 'var(--line-height-relaxed)' }}>
              <strong style={{ color: 'var(--color-accent-blue)' }}>AI Communication Synthesis: </strong>
              {intelligence?.healthScore.explanation ?? 'RF propagation margins across S/X-Band frequencies are nominal. Houston ground station provides optimal elevation angle for upcoming OPS-SAT-1 pass.'}
            </div>
          </div>
        </GlassCard>

        {/* Right Column: Recommended Handover & Link Warnings */}
        <GlassCard variant="default">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <h3 style={{ margin: 0, fontSize: 'var(--font-size-md)', color: 'var(--color-accent-blue)' }}>
              Automated Handover & Predictive Warnings
            </h3>

            <div style={{ padding: 'var(--space-3)', background: 'rgba(0, 212, 255, 0.04)', borderLeft: '3px solid var(--color-accent-blue)', borderRadius: '0 var(--radius-md) var(--radius-md) 0' }}>
              <h4 style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-accent-blue)', textTransform: 'uppercase', margin: '0 0 var(--space-1) 0' }}>
                Recommended Handover Sequence
              </h4>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-primary)', margin: 0 }}>
                Initiate S-Band downlink handover from <strong>HOU-01 (Houston)</strong> to <strong>BLR-01 (Bangalore)</strong> at 13:42 UTC to prevent horizon clipping.
              </p>
            </div>

            <div style={{ padding: 'var(--space-3)', background: 'rgba(255, 170, 0, 0.04)', borderLeft: '3px solid var(--color-accent-amber)', borderRadius: '0 var(--radius-md) var(--radius-md) 0' }}>
              <h4 style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-accent-amber)', textTransform: 'uppercase', margin: '0 0 var(--space-1) 0' }}>
                Atmospheric Fade Warning
              </h4>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', margin: 0 }}>
                High moisture content over Svalbard station (SVB-01) may reduce Ka-Band link margin by 1.8 dB. Switch payload telemetry to X-Band backup.
              </p>
            </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
};

export default React.memo(AICommunicationIntelligence);
