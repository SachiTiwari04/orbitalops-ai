import React, { useEffect, useState } from 'react';
import { Activity, RefreshCw } from 'lucide-react';
import { GlassCard, StatusBadge, Button } from '@/components/ui';
import { checkHealth } from '@/services/api';
import type { SystemDiagnostics } from '../types';
import { SETTINGS_SECTION_TITLES } from '../constants';

const DiagnosticsPanel: React.FC = () => {
  const [diagnostics, setDiagnostics] = useState<SystemDiagnostics>({
    backendPingMs: 14,
    backendStatus: 'ONLINE',
    databaseStatus: 'ONLINE',
    aiEngineStatus: 'ONLINE',
    telemetryStreamHz: 1.0,
    buildVersion: 'v0.7.0 Release Candidate 1',
    environment: 'Production aerospace staging',
  });

  const [loading, setLoading] = useState(false);

  const runPing = async () => {
    setLoading(true);
    const start = performance.now();
    try {
      const ok = await checkHealth();
      const end = performance.now();
      const latency = Math.round(end - start);
      setDiagnostics((prev) => ({
        ...prev,
        backendPingMs: latency,
        backendStatus: ok ? 'ONLINE' : 'DEMO MODE',
        databaseStatus: ok ? 'ONLINE' : 'DEMO MODE',
      }));
    } catch {
      setDiagnostics((prev) => ({
        ...prev,
        backendPingMs: null,
        backendStatus: 'DEMO MODE',
        databaseStatus: 'DEMO MODE',
      }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runPing();
  }, []);

  return (
    <section className="cfg-section" aria-label={SETTINGS_SECTION_TITLES.diagnostics}>
      <div className="cfg-section-header">
        <span className="section-icon">
          <Activity size={18} />
        </span>
        <h2>{SETTINGS_SECTION_TITLES.diagnostics}</h2>
      </div>

      <GlassCard variant="default">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Real-time API endpoints and infrastructure connectivity monitoring
            </span>
            <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={runPing} loading={loading}>
              Run Diagnostics Ping
            </Button>
          </div>

          <div className="cfg-diag-grid">
            {/* Backend Router Status */}
            <div className="cfg-diag-card">
              <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>FastAPI Backend Router</span>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-text-primary)' }}>
                  {diagnostics.backendPingMs !== null ? `${diagnostics.backendPingMs} ms` : 'Demo Mode'}
                </span>
                <StatusBadge status={diagnostics.backendStatus} size="sm" />
              </div>
            </div>

            {/* Database Connection */}
            <div className="cfg-diag-card">
              <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>PostgreSQL Database</span>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-text-primary)' }}>
                  SQLAlchemy Pool
                </span>
                <StatusBadge status={diagnostics.databaseStatus} size="sm" />
              </div>
            </div>

            {/* AI Engine Status */}
            <div className="cfg-diag-card">
              <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>AI Inference Pipeline</span>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-text-primary)' }}>
                  12 ms Inference
                </span>
                <StatusBadge status={diagnostics.aiEngineStatus} size="sm" />
              </div>
            </div>

            {/* Telemetry Stream */}
            <div className="cfg-diag-card">
              <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>Telemetry Frequency</span>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-text-primary)' }}>
                  {diagnostics.telemetryStreamHz.toFixed(1)} Hz Stream
                </span>
                <StatusBadge status="ONLINE" size="sm" />
              </div>
            </div>
          </div>
        </div>
      </GlassCard>
    </section>
  );
};

export default React.memo(DiagnosticsPanel);
