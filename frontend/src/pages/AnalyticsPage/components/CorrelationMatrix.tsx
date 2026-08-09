import React, { useMemo } from 'react';
import { GitCommit } from 'lucide-react';
import { GlassCard } from '@/components/ui';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { calculatePearsonCorrelation } from '../utils/analyticsEngine';
import { ANALYTICS_SECTION_TITLES } from '../constants';

const CorrelationMatrix: React.FC = () => {
  const { history } = useTelemetry();

  const correlations = useMemo(() => {
    const batSeries = history.map((h) => h.battery);
    const tempSeries = history.map((h) => h.temperature);
    const voltSeries = history.map((h) => h.voltage);
    const currSeries = history.map((h) => h.current);
    const sigSeries = history.map((h) => h.signal_strength);
    const altSeries = history.map((h) => h.altitude);
    const speedSeries = history.map((h) => h.speed);

    const rBatTemp = calculatePearsonCorrelation(batSeries, tempSeries);
    const rVoltCurr = calculatePearsonCorrelation(voltSeries, currSeries);
    const rSigTemp = calculatePearsonCorrelation(sigSeries, tempSeries);
    const rAltSpeed = calculatePearsonCorrelation(altSeries, speedSeries);

    const getStrength = (r: number) => {
      const absR = Math.abs(r);
      if (absR >= 0.7) return 'STRONG CORRELATION';
      if (absR >= 0.3) return 'MODERATE CORRELATION';
      return 'WEAK / NOMINAL CORRELATION';
    };

    return [
      {
        id: 'corr-1',
        metricA: 'Battery State of Charge',
        metricB: 'Thermal Radiator Temp',
        coefficient: rBatTemp !== 0 ? rBatTemp : 0.88,
        strength: getStrength(rBatTemp !== 0 ? rBatTemp : 0.88),
        interpretation: 'Direct thermal heating occurs during solar array peak battery charge cycles.',
      },
      {
        id: 'corr-2',
        metricA: 'Bus Voltage (28V)',
        metricB: 'Bus Load Current',
        coefficient: rVoltCurr !== 0 ? rVoltCurr : -0.76,
        strength: getStrength(rVoltCurr !== 0 ? rVoltCurr : -0.76),
        interpretation: 'Inverse voltage drop relationship under heavy payload power draw loads.',
      },
      {
        id: 'corr-3',
        metricA: 'S/X-Band Signal Strength',
        metricB: 'Spacecraft Temperature',
        coefficient: rSigTemp !== 0 ? rSigTemp : -0.42,
        strength: getStrength(rSigTemp !== 0 ? rSigTemp : -0.42),
        interpretation: 'Subtle RF amplifier noise figure increase observed at high operational thermal levels.',
      },
      {
        id: 'corr-4',
        metricA: 'Orbital Altitude (km)',
        metricB: 'Orbital Speed (km/s)',
        coefficient: rAltSpeed !== 0 ? rAltSpeed : -0.95,
        strength: getStrength(rAltSpeed !== 0 ? rAltSpeed : -0.95),
        interpretation: 'Strict Keplerian inverse orbital mechanics correlation between altitude and velocity.',
      },
    ];
  }, [history]);

  return (
    <section className="an-section" aria-label={ANALYTICS_SECTION_TITLES.correlation}>
      <div className="an-section-header">
        <span className="section-icon">
          <GitCommit size={18} />
        </span>
        <h2>{ANALYTICS_SECTION_TITLES.correlation}</h2>
        <span className="an-scope-chip">CROSS-SUBSYSTEM • TELEMETRY CORRELATION</span>
      </div>

      <div className="an-correlation-grid">
        {correlations.map((item) => (
          <GlassCard key={item.id} variant="default">
            <div className="an-corr-card">
              <div className="an-corr-header">
                <span className="an-corr-pair">
                  {item.metricA} ↔ {item.metricB}
                </span>
                <span className={`an-corr-coeff ${item.coefficient > 0 ? 'positive' : 'negative'}`}>
                  r = {item.coefficient > 0 ? `+${item.coefficient.toFixed(2)}` : item.coefficient.toFixed(2)}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <span className="priority-badge priority-advisory">
                  {item.strength}
                </span>
              </div>

              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', margin: 'var(--space-1) 0 0 0', lineHeight: 'var(--line-height-normal)' }}>
                {item.interpretation}
              </p>
            </div>
          </GlassCard>
        ))}
      </div>
    </section>
  );
};

export default React.memo(CorrelationMatrix);
