import React, { useMemo } from 'react';
import { Calendar, Radio, Signal } from 'lucide-react';
import { GlassCard, StatusBadge } from '@/components/ui';
import type { PassPredictionItem } from '../types';
import { GS_SECTION_TITLES } from '../constants';

const PassPredictor: React.FC = () => {
  // Generated upcoming pass schedule
  const passes: PassPredictionItem[] = useMemo(() => {
    const now = Date.now();
    return [
      {
        id: 'pass-1',
        satelliteName: 'OPS-SAT-1',
        stationName: 'Houston Operations Center',
        stationCode: 'HOU-01',
        aosTimestamp: new Date(now + 18 * 60 * 1000).toLocaleTimeString([], { hour12: false }),
        losTimestamp: new Date(now + 31 * 60 * 1000).toLocaleTimeString([], { hour12: false }),
        durationMinutes: 13,
        maxElevationDeg: 68,
        estimatedSignalDbm: 92,
        linkConfidence: 0.98,
        isNextPass: true,
      },
      {
        id: 'pass-2',
        satelliteName: 'OPS-SAT-2',
        stationName: 'Bangalore Tracking Station',
        stationCode: 'BLR-01',
        aosTimestamp: new Date(now + 42 * 60 * 1000).toLocaleTimeString([], { hour12: false }),
        losTimestamp: new Date(now + 56 * 60 * 1000).toLocaleTimeString([], { hour12: false }),
        durationMinutes: 14,
        maxElevationDeg: 74,
        estimatedSignalDbm: 88,
        linkConfidence: 0.95,
        isNextPass: false,
      },
      {
        id: 'pass-3',
        satelliteName: 'OPS-SAT-3',
        stationName: 'Svalbard Arctic Station',
        stationCode: 'SVB-01',
        aosTimestamp: new Date(now + 78 * 60 * 1000).toLocaleTimeString([], { hour12: false }),
        losTimestamp: new Date(now + 90 * 60 * 1000).toLocaleTimeString([], { hour12: false }),
        durationMinutes: 12,
        maxElevationDeg: 52,
        estimatedSignalDbm: 85,
        linkConfidence: 0.91,
        isNextPass: false,
      },
      {
        id: 'pass-4',
        satelliteName: 'OPS-SAT-4',
        stationName: 'Madrid Tracking Station',
        stationCode: 'MAD-01',
        aosTimestamp: new Date(now + 115 * 60 * 1000).toLocaleTimeString([], { hour12: false }),
        losTimestamp: new Date(now + 129 * 60 * 1000).toLocaleTimeString([], { hour12: false }),
        durationMinutes: 14,
        maxElevationDeg: 61,
        estimatedSignalDbm: 90,
        linkConfidence: 0.96,
        isNextPass: false,
      },
      {
        id: 'pass-5',
        satelliteName: 'OPS-SAT-5',
        stationName: 'Perth Tracking Station',
        stationCode: 'PER-01',
        aosTimestamp: new Date(now + 155 * 60 * 1000).toLocaleTimeString([], { hour12: false }),
        losTimestamp: new Date(now + 168 * 60 * 1000).toLocaleTimeString([], { hour12: false }),
        durationMinutes: 13,
        maxElevationDeg: 58,
        estimatedSignalDbm: 83,
        linkConfidence: 0.89,
        isNextPass: false,
      },
    ];
  }, []);

  return (
    <section className="gs-section" aria-label={GS_SECTION_TITLES.passPredictor}>
      <div className="gs-section-header">
        <span className="section-icon">
          <Calendar size={18} />
        </span>
        <h2>{GS_SECTION_TITLES.passPredictor}</h2>
      </div>

      <div className="gs-predictor-grid">
        {passes.map((pass) => (
          <GlassCard
            key={pass.id}
            variant={pass.isNextPass ? 'interactive' : 'default'}
            className={pass.isNextPass ? 'border-active' : ''}
          >
            <div className="gs-pass-card">
              <div className="gs-pass-header">
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span className="gs-pass-sat">{pass.satelliteName}</span>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-accent-blue)', fontFamily: 'var(--font-family-mono)' }}>
                    {pass.stationName} ({pass.stationCode})
                  </span>
                </div>
                <StatusBadge
                  status={pass.isNextPass ? 'ONLINE' : 'INFO'}
                  label={pass.isNextPass ? 'NEXT PASS' : 'SCHEDULED'}
                  pulse={pass.isNextPass}
                  size="sm"
                />
              </div>

              <div className="gs-pass-meta">
                <div className="gs-pass-meta-item">
                  <span className="gs-pass-lbl">AOS (Acquisition)</span>
                  <span className="gs-pass-val">{pass.aosTimestamp}</span>
                </div>
                <div className="gs-pass-meta-item">
                  <span className="gs-pass-lbl">LOS (Loss)</span>
                  <span className="gs-pass-val">{pass.losTimestamp}</span>
                </div>
                <div className="gs-pass-meta-item">
                  <span className="gs-pass-lbl">Pass Duration</span>
                  <span className="gs-pass-val">{pass.durationMinutes} min</span>
                </div>
                <div className="gs-pass-meta-item">
                  <span className="gs-pass-lbl">Max Elevation</span>
                  <span className="gs-pass-val">{pass.maxElevationDeg}° MAX ELEV</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)', paddingTop: 'var(--space-1)', borderTop: '1px solid var(--color-border)' }}>
                <span>Signal Estimate: <strong style={{ color: 'var(--color-accent-green)' }}>{pass.estimatedSignalDbm} dBm</strong></span>
                <span>Confidence: <strong style={{ color: 'var(--color-text-primary)' }}>{(pass.linkConfidence * 100).toFixed(0)}%</strong></span>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </section>
  );
};

export default React.memo(PassPredictor);
