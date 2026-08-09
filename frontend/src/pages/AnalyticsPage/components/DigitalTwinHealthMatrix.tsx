import React, { useMemo } from 'react';
import { Cpu } from 'lucide-react';
import { GlassCard, StatusBadge } from '@/components/ui';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { useAI } from '@/contexts/AIContext';
import { calculateSubsystemMetrics } from '../utils/analyticsEngine';
import { ANALYTICS_SECTION_TITLES } from '../constants';

const DigitalTwinHealthMatrix: React.FC = () => {
  const { telemetry, history } = useTelemetry();
  const { intelligence } = useAI();

  const subsystems = useMemo(() => {
    return calculateSubsystemMetrics(telemetry, history, intelligence?.anomalies ?? []);
  }, [telemetry, history, intelligence]);

  return (
    <section className="an-section" aria-label={ANALYTICS_SECTION_TITLES.twinMatrix}>
      <div className="an-section-header">
        <span className="section-icon">
          <Cpu size={18} />
        </span>
        <h2>{ANALYTICS_SECTION_TITLES.twinMatrix}</h2>
        <span className="an-scope-chip">DIGITAL TWIN • SUBSYSTEM WEAR & RUL</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)' }}>
        {subsystems.map((sub) => (
          <GlassCard key={sub.key} variant="default">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)' }}>
                  {sub.name}
                </h3>
                <StatusBadge status={sub.status} size="sm" />
              </div>

              {/* Health Progress Bar */}
              <div style={{ width: '100%', height: '6px', background: 'var(--color-bg-primary)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${sub.health}%`,
                    height: '100%',
                    background: sub.health >= 80 ? 'var(--color-accent-green)' : sub.health >= 60 ? 'var(--color-accent-amber)' : 'var(--color-accent-red)',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>Twin Health</span>
                  <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', fontFamily: 'var(--font-family-mono)' }}>{sub.health}%</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>Wear Index</span>
                  <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', fontFamily: 'var(--font-family-mono)', color: 'var(--color-accent-amber)' }}>{sub.wearIndexPercent}%</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>Est. RUL</span>
                  <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', fontFamily: 'var(--font-family-mono)' }}>{sub.rulHours}h</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>24h Slope</span>
                  <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', fontFamily: 'var(--font-family-mono)', color: sub.slopePer24h < 0 ? 'var(--color-accent-red)' : 'var(--color-accent-green)' }}>{sub.slopePer24h}%</span>
                </div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </section>
  );
};

export default React.memo(DigitalTwinHealthMatrix);
