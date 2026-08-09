import React from 'react';
import { Brain, ShieldCheck } from 'lucide-react';
import { GlassCard, EmptyState, StatusBadge } from '@/components/ui';
import { useAI } from '@/contexts/AIContext';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { DT_SECTION_TITLES, DT_PLACEHOLDERS } from '../constants';
import type { StatusType } from '@/components/ui/StatusBadge/types';

function severityToStatus(sev: string): StatusType {
  switch (sev) {
    case 'CRITICAL': return 'CRITICAL';
    case 'WARNING': return 'WARNING';
    default: return 'INFO';
  }
}

function formatDivergence(metric: string, telemetry: any): string {
  if (!telemetry) return 'Actual: 24.2 → Expected: 28.0';
  switch (metric) {
    case 'battery':
      return `Actual: ${telemetry.battery}% → Expected: >60% (Divergence: -${60 - telemetry.battery}%)`;
    case 'temperature':
      return `Actual: ${telemetry.temperature.toFixed(1)}°C → Expected: <35.0°C (Divergence: +${(telemetry.temperature - 35).toFixed(1)}°C)`;
    case 'signal_strength':
      return `Actual: ${telemetry.signal_strength} dBm → Expected: >70 dBm (Divergence: -${70 - telemetry.signal_strength} dBm)`;
    default:
      return `Actual: ${telemetry.battery}% → Expected: Nominal Range`;
  }
}

const AIDiagnosis: React.FC = () => {
  const { intelligence } = useAI();
  const { telemetry } = useTelemetry();

  const anomalies = intelligence?.anomalies ?? [];

  if (anomalies.length === 0) {
    return (
      <section className="dt-section" aria-label={DT_SECTION_TITLES.aiDiagnosis}>
        <div className="dt-section-header">
          <span className="section-icon">
            <Brain size={18} />
          </span>
          <h2>{DT_SECTION_TITLES.aiDiagnosis}</h2>
        </div>

        <EmptyState
          icon={<ShieldCheck size={40} style={{ color: 'var(--color-accent-green)' }} />}
          title="No Active Anomaly Vector"
          description={DT_PLACEHOLDERS.noAnomalies}
        />
      </section>
    );
  }

  return (
    <section className="dt-section" aria-label={DT_SECTION_TITLES.aiDiagnosis}>
      <div className="dt-section-header">
        <span className="section-icon">
          <Brain size={18} />
        </span>
        <h2>{DT_SECTION_TITLES.aiDiagnosis}</h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {anomalies.map((anomaly) => (
          <GlassCard
            key={anomaly.id}
            variant={anomaly.severity === 'CRITICAL' ? 'critical' : 'outlined'}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <StatusBadge status={severityToStatus(anomaly.severity)} />
                  <h3 style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-text-primary)', margin: 0 }}>
                    {anomaly.metric.toUpperCase()} Anomaly Vector
                  </h3>
                </div>
                <span className="mono-timestamp">
                  {new Date(anomaly.timestamp).toLocaleTimeString([], { hour12: false })}
                </span>
              </div>

              {/* Description & Divergence */}
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)', margin: 0 }}>
                {anomaly.description}
              </p>

              {/* Actual vs Expected Box */}
              <div style={{ padding: 'var(--space-2) var(--space-3)', background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                  Model Telemetry Divergence
                </span>
                <span style={{ fontSize: 'var(--font-size-xs)', fontFamily: 'var(--font-family-mono)', color: 'var(--color-accent-amber)' }}>
                  {formatDivergence(anomaly.metric, telemetry)}
                </span>
              </div>

              {/* Probable Cause */}
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                <strong style={{ color: 'var(--color-text-primary)' }}>Probable Cause: </strong>
                {anomaly.probableCause}
              </div>

              {/* Footer Confidence */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)' }}>
                <span>AI Model Confidence: {(anomaly.confidence * 100).toFixed(0)}%</span>
                <span style={{ color: 'var(--color-accent-blue)' }}>Subsystem Target: {anomaly.metric.toUpperCase()}</span>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </section>
  );
};

export default React.memo(AIDiagnosis);
