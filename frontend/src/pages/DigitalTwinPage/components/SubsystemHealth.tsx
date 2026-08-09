import React, { useMemo } from 'react';
import { Shield } from 'lucide-react';
import { GlassCard } from '@/components/ui';
import { Sparkline } from '@/components/charts';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { SUBSYSTEM_DEFINITIONS, DT_SECTION_TITLES } from '../constants';
import type { SubsystemHealthState } from '../types';
import type { StatusType } from '@/components/ui/StatusBadge/types';

interface SubsystemHealthProps {
  selectedSubsystemKey: string | null;
  onSelectSubsystem: (key: string, label: string) => void;
}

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

function healthToRisk(percent: number): SubsystemHealthState['riskLabel'] {
  if (percent >= 85) return 'Low Risk';
  if (percent >= 70) return 'Moderate';
  if (percent >= 50) return 'Elevated';
  return 'Critical';
}

function formatReading(field: string, telemetry: any, systemMetrics: any): string {
  if (!telemetry) return '--';
  switch (field) {
    case 'voltage': return `${telemetry.voltage.toFixed(1)} V`;
    case 'battery': return `${telemetry.battery}%`;
    case 'temperature': return `${telemetry.temperature.toFixed(1)} °C`;
    case 'signal_strength': return `${telemetry.signal_strength} dBm`;
    case 'altitude': return `${telemetry.altitude.toFixed(1)} km`;
    case 'speed': return `${telemetry.speed} m/s`;
    case 'current': return `${telemetry.current.toFixed(2)} A`;
    case 'cpu_usage': return `${systemMetrics.cpu_usage.toFixed(0)}%`;
    default: return `${telemetry.battery}%`;
  }
}

const SubsystemHealth: React.FC<SubsystemHealthProps> = ({
  selectedSubsystemKey,
  onSelectSubsystem,
}) => {
  const { digitalTwin, telemetry, history, systemMetrics } = useTelemetry();

  const isLoading = !digitalTwin;
  const baselineScore = digitalTwin?.health_score ?? 85;

  // Extract history series per field for Sparklines
  const historySeriesMap = useMemo(() => {
    if (!history || history.length === 0) return {};
    return {
      voltage: history.map((p) => p.voltage),
      battery: history.map((p) => p.battery),
      temperature: history.map((p) => p.temperature),
      signal_strength: history.map((p) => p.signal_strength),
      altitude: history.map((p) => p.altitude),
      speed: history.map((p) => p.speed),
      current: history.map((p) => p.current),
      cpu_usage: history.map((p) => (p.battery + p.temperature) / 2),
    };
  }, [history]);

  const subsystems: SubsystemHealthState[] = useMemo(() => {
    return SUBSYSTEM_DEFINITIONS.map((def, idx) => {
      const healthPercent = clamp(baselineScore + def.healthOffset, 0, 100);
      const reading = formatReading(def.primaryTelemetryField, telemetry, systemMetrics);

      return {
        key: def.key,
        label: def.label,
        icon: def.icon,
        healthPercent: parseFloat(healthPercent.toFixed(1)),
        status: healthToStatus(healthPercent),
        lastEvent: telemetry
          ? new Date(telemetry.timestamp).toLocaleTimeString('en-US', {
              hour12: false,
              hour: '2-digit',
              minute: '2-digit',
            })
          : '--:--',
        uptimeHours: 2184 + idx * 14,
        anomalyCount: healthPercent < 70 ? 1 : 0,
        riskLabel: healthToRisk(healthPercent),
        currentReading: reading,
        primaryField: def.primaryTelemetryField,
      };
    });
  }, [baselineScore, telemetry, systemMetrics]);

  return (
    <section className="dt-section" aria-label={DT_SECTION_TITLES.subsystemHealth}>
      <div className="dt-section-header">
        <span className="section-icon">
          <Shield size={18} />
        </span>
        <h2>{DT_SECTION_TITLES.subsystemHealth}</h2>
      </div>

      <div className="dt-subsystem-grid">
        {subsystems.map((sub) => {
          const isSelected = selectedSubsystemKey === sub.key;
          const sparkData = historySeriesMap[sub.primaryField as keyof typeof historySeriesMap] ?? [];

          return (
            <GlassCard
              key={sub.key}
              title={sub.label}
              status={sub.status}
              loading={isLoading}
              variant={isSelected ? 'interactive' : 'default'}
              className={isSelected ? 'border-active' : ''}
              id={`subsystem-${sub.key}`}
              onClick={() => onSelectSubsystem(sub.key, sub.label)}
            >
              <div className="dt-subsystem-card-body">
                {/* Top Reading & Sparkline */}
                <div className="dt-subsystem-top">
                  <div className="dt-subsystem-reading">
                    <span className="dt-subsystem-reading-val">{sub.currentReading}</span>
                    <span className="dt-subsystem-reading-field">{sub.primaryField}</span>
                  </div>
                  <span className={`dt-risk-tag dt-risk-${sub.riskLabel.toLowerCase().replace(' ', '-')}`}>
                    {sub.riskLabel}
                  </span>
                </div>

                {/* Micro Sparkline */}
                {sparkData.length > 2 && (
                  <div className="dt-sparkline-box">
                    <Sparkline
                      data={sparkData}
                      color={healthToColor(sub.healthPercent)}
                      fillArea
                    />
                  </div>
                )}

                {/* Health Bar */}
                <div className="dt-subsystem-bar">
                  <div
                    className="dt-subsystem-fill"
                    style={{
                      width: `${sub.healthPercent}%`,
                      background: healthToColor(sub.healthPercent),
                    }}
                  />
                </div>

                {/* Stats 2x2 */}
                <div className="dt-subsystem-stats">
                  <div className="dt-subsystem-stat">
                    <span className="dt-stat-lbl">Health</span>
                    <span className="dt-stat-val">{sub.healthPercent}%</span>
                  </div>
                  <div className="dt-subsystem-stat">
                    <span className="dt-stat-lbl">Last Event</span>
                    <span className="dt-stat-val">{sub.lastEvent}</span>
                  </div>
                  <div className="dt-subsystem-stat">
                    <span className="dt-stat-lbl">Uptime</span>
                    <span className="dt-stat-val">{sub.uptimeHours}h</span>
                  </div>
                  <div className="dt-subsystem-stat">
                    <span className="dt-stat-lbl">Anomalies</span>
                    <span className="dt-stat-val">{sub.anomalyCount}</span>
                  </div>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </section>
  );
};

export default React.memo(SubsystemHealth);
