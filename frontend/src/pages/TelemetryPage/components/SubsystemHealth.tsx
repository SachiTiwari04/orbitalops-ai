import React, { useMemo } from 'react';
import { Shield } from 'lucide-react';
import { GlassCard, StatusBadge } from '@/components/ui';
import { useTelemetry } from '@/contexts/TelemetryContext';
import type { StatusType } from '@/components/ui/StatusBadge/types';
import type { SubsystemState } from '../types';
import { SUBSYSTEM_CONFIGS, SECTION_TITLES } from '../constants';

/**
 * SubsystemHealth
 *
 * "Which subsystem requires attention?"
 * Derives subsystem health deterministically from DigitalTwinState.health_score
 * using bounded offsets defined in SUBSYSTEM_CONFIGS.
 * No random values — predictable rendering.
 */

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function healthToStatus(percent: number): StatusType {
  if (percent >= 80) return 'ONLINE';
  if (percent >= 60) return 'WARNING';
  return 'CRITICAL';
}

function healthToColor(percent: number): string {
  if (percent >= 80) return 'var(--color-accent-green)';
  if (percent >= 60) return 'var(--color-accent-amber)';
  return 'var(--color-accent-red)';
}

const SubsystemHealth: React.FC = () => {
  const { digitalTwin, telemetry } = useTelemetry();

  const isLoading = !digitalTwin;
  const baselineScore = digitalTwin?.health_score ?? 0;

  const subsystems: SubsystemState[] = useMemo(() => {
    return SUBSYSTEM_CONFIGS.map((config) => {
      const healthPercent = clamp(
        baselineScore + config.healthOffset,
        0,
        100
      );

      return {
        key: config.key,
        label: config.label,
        icon: config.icon,
        healthPercent: parseFloat(healthPercent.toFixed(1)),
        status: healthToStatus(healthPercent),
        lastEvent: telemetry
          ? new Date(telemetry.timestamp).toLocaleTimeString('en-US', {
              hour12: false,
              hour: '2-digit',
              minute: '2-digit',
            })
          : '--:--',
        uptimeHours: 2184 + SUBSYSTEM_CONFIGS.indexOf(config) * 12,
        anomalyCount: healthPercent < 70 ? 1 : 0,
      };
    });
  }, [baselineScore, telemetry]);

  return (
    <section
      className="telemetry-section"
      aria-label={SECTION_TITLES.subsystemHealth}
    >
      <div className="telemetry-section-header">
        <span className="section-icon">
          <Shield size={18} />
        </span>
        <h2>{SECTION_TITLES.subsystemHealth}</h2>
      </div>
      <div className="subsystem-health-grid">
        {subsystems.map((sub) => (
          <GlassCard
            key={sub.key}
            title={sub.label}
            status={sub.status}
            loading={isLoading}
            variant="interactive"
            id={`subsystem-${sub.key}`}
          >
            <div className="subsystem-card-body">
              <div className="subsystem-health-bar">
                <div
                  className="subsystem-health-fill"
                  style={{
                    width: `${sub.healthPercent}%`,
                    background: healthToColor(sub.healthPercent),
                  }}
                />
              </div>

              <div className="subsystem-stats">
                <div className="subsystem-stat">
                  <span className="subsystem-stat-label">Health</span>
                  <span className="subsystem-stat-value">
                    {sub.healthPercent}%
                  </span>
                </div>
                <div className="subsystem-stat">
                  <span className="subsystem-stat-label">Last Event</span>
                  <span className="subsystem-stat-value">
                    {sub.lastEvent}
                  </span>
                </div>
                <div className="subsystem-stat">
                  <span className="subsystem-stat-label">Uptime</span>
                  <span className="subsystem-stat-value">
                    {sub.uptimeHours}h
                  </span>
                </div>
                <div className="subsystem-stat">
                  <span className="subsystem-stat-label">Anomalies</span>
                  <span className="subsystem-stat-value">
                    {sub.anomalyCount}
                  </span>
                </div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </section>
  );
};

export default React.memo(SubsystemHealth);
