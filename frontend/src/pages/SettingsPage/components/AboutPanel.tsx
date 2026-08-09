import React from 'react';
import { Info, Code2 } from 'lucide-react';
import { GlassCard } from '@/components/ui';
import { SETTINGS_SECTION_TITLES } from '../constants';

const TECH_STACK_BADGES = [
  'React 18',
  'TypeScript 5.x',
  'Vite 6',
  'FastAPI',
  'PostgreSQL',
  'SQLAlchemy',
  'Three.js / R3F',
  'Recharts DS-2',
  'Context API',
];

const AboutPanel: React.FC = () => {
  return (
    <section className="cfg-section" aria-label={SETTINGS_SECTION_TITLES.about}>
      <div className="cfg-section-header">
        <span className="section-icon">
          <Info size={18} />
        </span>
        <h2>{SETTINGS_SECTION_TITLES.about}</h2>
      </div>

      <GlassCard variant="default">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 'var(--font-size-md)', color: 'var(--color-accent-blue)' }}>
                OrbitalOps AI — Mission Operations Platform
              </h3>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)', fontFamily: 'var(--font-family-mono)' }}>
                Release Candidate 1 (RC-1) · Version 0.7.0
              </span>
            </div>
            <span className="priority-badge priority-advisory">
              AEROSPACE MISSION CONTROL
            </span>
          </div>

          <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 'var(--line-height-relaxed)' }}>
            OrbitalOps AI is an AI-powered Mission Operations Platform for satellite health monitoring, real-time telemetry visualization, Digital Twin wear prediction, mission simulation, anomaly detection, ground station tracking, and operator decision support.
          </p>

          <div style={{ paddingTop: 'var(--space-2)', borderTop: '1px solid var(--color-border)' }}>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', display: 'block', marginBottom: 'var(--space-2)' }}>
              Core Technology Stack
            </span>
            <div className="cfg-tech-grid">
              {TECH_STACK_BADGES.map((badge, i) => (
                <span key={i} className="cfg-tech-badge">
                  {badge}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10px', color: 'var(--color-text-tertiary)', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--color-border)' }}>
            <span>Designed & Developed by Google DeepMind Advanced Agentic Coding Team</span>
            <span>Apache 2.0 Aerospace License</span>
          </div>
        </div>
      </GlassCard>
    </section>
  );
};

export default React.memo(AboutPanel);
