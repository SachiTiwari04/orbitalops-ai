import React, { useMemo } from 'react';
import { Brain, CheckCircle } from 'lucide-react';
import { GlassCard, StatusBadge } from '@/components/ui';
import { useAI } from '@/contexts/AIContext';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { calculateLinearSlope } from '../utils/analyticsEngine';
import { ANALYTICS_SECTION_TITLES } from '../constants';
import type { FailureHorizonItem } from '../types';

const ExecutiveAIBrief: React.FC = () => {
  const { intelligence } = useAI();
  const { telemetry, history } = useTelemetry();

  const failureHorizons: FailureHorizonItem[] = useMemo(() => {
    const activeAnomalies = intelligence?.anomalies ?? [];
    
    // Map active anomalies directly to predictive failure horizon forecasts
    if (activeAnomalies.length > 0) {
      return activeAnomalies.slice(0, 3).map((anom, idx) => {
        let metricTitle = 'Subsystem Parameter Degradation';
        let subsystemName = 'Payload & Core';
        let days = 14;

        if (anom.metric === 'adcs') {
          metricTitle = 'ADCS Reaction Wheel Momentum Saturation';
          subsystemName = 'Attitude Control (ADCS)';
          days = 7;
        } else if (anom.metric === 'battery') {
          metricTitle = 'Battery Depth-of-Discharge Capacity';
          subsystemName = 'EPS Storage';
          const bat = telemetry?.battery ?? 85;
          const slope = calculateLinearSlope(history.map((h) => h.battery)).slope;
          days = slope < 0 ? Math.max(2, Math.round((bat - 30) / Math.abs(slope))) : 14;
        } else if (anom.metric === 'temperature') {
          metricTitle = 'Thermal Radiator Cooling Balance';
          subsystemName = 'TCS Thermal';
          const temp = telemetry?.temperature ?? 22;
          const slope = calculateLinearSlope(history.map((h) => h.temperature)).slope;
          days = slope > 0 ? Math.max(3, Math.round((45 - temp) / slope)) : 30;
        } else if (anom.metric === 'signal_strength') {
          metricTitle = 'S/X-Band Telemetry Link Margin';
          subsystemName = 'Communications (COMMS)';
          days = 3;
        }

        return {
          id: `fh-${idx}`,
          metric: metricTitle,
          subsystem: subsystemName,
          predictedTimeframe: `In ${days} Days`,
          confidence: anom.confidence,
          riskLevel: anom.severity === 'CRITICAL' ? 'HIGH' : 'MEDIUM',
          mitigationSummary: anom.recommendedAction,
        };
      });
    }

    // Default nominal predictive horizons
    const bat = telemetry?.battery ?? 85;
    const temp = telemetry?.temperature ?? 22;
    const batSlope = calculateLinearSlope(history.map((h) => h.battery)).slope;
    const tempSlope = calculateLinearSlope(history.map((h) => h.temperature)).slope;

    const batDays = batSlope < 0 ? Math.max(3, Math.round((bat - 30) / Math.abs(batSlope))) : 14;
    const tempDays = tempSlope > 0 ? Math.max(5, Math.round((45 - temp) / tempSlope)) : 30;

    return [
      {
        id: 'fh-1',
        metric: 'Battery Depth-of-Discharge Capacity',
        subsystem: 'EPS Storage',
        predictedTimeframe: `In ${batDays} Days`,
        confidence: 0.92,
        riskLevel: bat < 60 ? 'HIGH' : 'MEDIUM',
        mitigationSummary: 'Reduce optical payload duty cycle by 15% during eclipse phases to reduce cell degradation.',
      },
      {
        id: 'fh-2',
        metric: 'Thermal Radiator Margin',
        subsystem: 'TCS Thermal',
        predictedTimeframe: `In ${tempDays} Days`,
        confidence: 0.88,
        riskLevel: temp > 30 ? 'HIGH' : 'LOW',
        mitigationSummary: 'Adjust solar array roll offset angle by +2° during beta angle peaks.',
      },
    ];
  }, [intelligence, telemetry, history]);

  const aiConfidence = useMemo(() => {
    if (!intelligence || intelligence.anomalies.length === 0) return '94.5%';
    const avgConf = intelligence.anomalies.reduce((sum, a) => sum + a.confidence, 0) / intelligence.anomalies.length;
    return `${(avgConf * 100).toFixed(1)}%`;
  }, [intelligence]);

  return (
    <section className="an-section" aria-label={ANALYTICS_SECTION_TITLES.aiBrief}>
      <div className="an-section-header">
        <span className="section-icon">
          <Brain size={18} />
        </span>
        <h2>{ANALYTICS_SECTION_TITLES.aiBrief}</h2>
        <span className="an-scope-chip amber">PREDICTIVE MODEL • 24H - 30D HORIZON</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
        {/* Left Column: Executive Mission Narrative */}
        <GlassCard variant="interactive">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 'var(--font-size-md)', color: 'var(--color-accent-blue)' }}>
                Executive Mission Operations Narrative
              </h3>
              <StatusBadge status="ONLINE" label={`AI CONFIDENCE: ${aiConfidence}`} />
            </div>

            <div style={{ padding: 'var(--space-3)', background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-primary)', lineHeight: 'var(--line-height-relaxed)' }}>
              <strong style={{ color: 'var(--color-accent-blue)' }}>AI Analytical Summary: </strong>
              {intelligence?.healthScore.explanation ?? 'Mission operations remain within nominal margins across all primary subsystems. Solar array generation is maintaining battery SOC above 84%. S/X-Band telemetry links are operating with zero RF packet drops.'}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <h4 style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', margin: 0 }}>
                Top Operator Recommendations
              </h4>
              {intelligence?.recommendations.slice(0, 2).map((rec, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-2)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                  <CheckCircle size={14} style={{ color: 'var(--color-accent-green)', flexShrink: 0, marginTop: '2px' }} />
                  <span>{rec.action}</span>
                </div>
              )) ?? (
                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                  Maintain current orbital thermal dissipation parameters during upcoming eclipse pass.
                </div>
              )}
            </div>
          </div>
        </GlassCard>

        {/* Right Column: Predictive Failure Horizon Forecasts */}
        <GlassCard variant="default">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <h3 style={{ margin: 0, fontSize: 'var(--font-size-md)', color: 'var(--color-accent-blue)' }}>
              Predictive Failure Horizon Forecasts
            </h3>

            {failureHorizons.map((item) => (
              <div key={item.id} style={{ padding: 'var(--space-3)', background: 'rgba(255, 170, 0, 0.04)', borderLeft: '3px solid var(--color-accent-amber)', borderRadius: '0 var(--radius-md) var(--radius-md) 0', display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-text-primary)' }}>
                    {item.metric} ({item.subsystem})
                  </span>
                  <StatusBadge status={item.riskLevel === 'HIGH' ? 'CRITICAL' : 'WARNING'} label={item.predictedTimeframe} size="sm" />
                </div>
                <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', margin: 0 }}>
                  {item.mitigationSummary}
                </p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </section>
  );
};

export default React.memo(ExecutiveAIBrief);
