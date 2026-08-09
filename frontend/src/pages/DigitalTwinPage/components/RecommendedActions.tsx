import React, { useMemo } from 'react';
import { ListChecks, CheckCircle2 } from 'lucide-react';
import { GlassCard, EmptyState, StatusBadge } from '@/components/ui';
import { useAI } from '@/contexts/AIContext';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { DT_SECTION_TITLES, DT_PLACEHOLDERS, STANDARD_OPERATING_PROCEDURES } from '../constants';
import type { StatusType } from '@/components/ui/StatusBadge/types';

function severityToStatus(sev: string): StatusType {
  switch (sev) {
    case 'CRITICAL': return 'CRITICAL';
    case 'WARNING': return 'WARNING';
    default: return 'INFO';
  }
}

const RecommendedActions: React.FC = () => {
  const { intelligence } = useAI();
  const { digitalTwin } = useTelemetry();

  // Combine recommendations
  const recommendations = useMemo(() => {
    const list: Array<{
      id: string;
      action: string;
      explanation: string;
      severity: string;
      confidence: number;
      metricKey: string;
    }> = [];

    // Add AI recommendations
    if (intelligence?.recommendations) {
      intelligence.recommendations.forEach((rec) => {
        const metricKey = rec.id.includes('battery') ? 'battery' : rec.id.includes('temp') ? 'temperature' : 'default';
        list.push({
          id: rec.id,
          action: rec.action,
          explanation: rec.explanation,
          severity: rec.severity,
          confidence: rec.confidence,
          metricKey,
        });
      });
    }

    // Add twin rule recommendations
    if (digitalTwin?.recommendations) {
      digitalTwin.recommendations.forEach((recText, i) => {
        if (!list.some((existing) => existing.action === recText)) {
          const metricKey = recText.toLowerCase().includes('battery') || recText.toLowerCase().includes('power')
            ? 'battery'
            : recText.toLowerCase().includes('thermal') || recText.toLowerCase().includes('temp')
            ? 'temperature'
            : recText.toLowerCase().includes('signal') || recText.toLowerCase().includes('ground')
            ? 'signal_strength'
            : 'default';

          list.push({
            id: `twin-rec-${i}`,
            action: recText,
            explanation: 'Derived from Digital Twin rule evaluation matrix.',
            severity: 'WARNING',
            confidence: 0.9,
            metricKey,
          });
        }
      });
    }

    return list;
  }, [intelligence, digitalTwin]);

  if (recommendations.length === 0) {
    return (
      <section className="dt-section" aria-label={DT_SECTION_TITLES.recommendedActions}>
        <div className="dt-section-header">
          <span className="section-icon">
            <ListChecks size={18} />
          </span>
          <h2>{DT_SECTION_TITLES.recommendedActions}</h2>
        </div>

        <EmptyState
          icon={<CheckCircle2 size={40} style={{ color: 'var(--color-accent-green)' }} />}
          title="All Subsystems Nominal"
          description={DT_PLACEHOLDERS.noActions}
        />
      </section>
    );
  }

  return (
    <section className="dt-section" aria-label={DT_SECTION_TITLES.recommendedActions}>
      <div className="dt-section-header">
        <span className="section-icon">
          <ListChecks size={18} />
        </span>
        <h2>{DT_SECTION_TITLES.recommendedActions}</h2>
      </div>

      <div className="dt-recommendations-list">
        {recommendations.map((rec) => {
          const sop = STANDARD_OPERATING_PROCEDURES[rec.metricKey] ?? STANDARD_OPERATING_PROCEDURES.default!;

          return (
            <GlassCard key={rec.id} variant="default">
              <div className="dt-rec-header">
                <h3 className="dt-rec-action">{rec.action}</h3>
                <StatusBadge status={severityToStatus(rec.severity)} />
              </div>

              <p className="dt-rec-explanation">{rec.explanation}</p>

              {/* Action Meta Metrics */}
              <div className="dt-rec-meta-grid">
                <div className="dt-rec-meta-item">
                  <span className="dt-rec-meta-lbl">Target Subsystem</span>
                  <span className="dt-rec-meta-val">{sop.affectedSubsystem}</span>
                </div>
                <div className="dt-rec-meta-item">
                  <span className="dt-rec-meta-lbl">Est. Procedure Duration</span>
                  <span className="dt-rec-meta-val">{sop.estimatedDuration}</span>
                </div>
                <div className="dt-rec-meta-item">
                  <span className="dt-rec-meta-lbl">Expected Health Impact</span>
                  <span className="dt-rec-meta-val">{sop.expectedImprovement}</span>
                </div>
              </div>

              {/* Numbered SOP Checklist */}
              <div className="dt-sop-box">
                <h4 className="dt-sop-title">Standard Operating Procedure (SOP Checklist)</h4>
                <ol className="dt-sop-list">
                  {sop.steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
                <div className="dt-sop-rollback">
                  <strong>Rollback / Fallback: </strong>
                  {sop.rollbackProcedure}
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </section>
  );
};

export default React.memo(RecommendedActions);
