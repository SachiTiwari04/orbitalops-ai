import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { GlassCard, StatusBadge } from '@/components/ui';
import { Sparkline } from '@/components/charts';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { SENSOR_GROUPS, DT_SECTION_TITLES } from '../constants';

function healthColor(status: string): string {
  switch (status) {
    case 'ONLINE': return 'var(--color-accent-green)';
    case 'WARNING': return 'var(--color-accent-amber)';
    case 'CRITICAL': return 'var(--color-accent-red)';
    default: return 'var(--color-accent-blue)';
  }
}

const SensorDetails: React.FC = () => {
  const { telemetry, history, systemMetrics } = useTelemetry();

  const historyMap = useMemo(() => {
    if (!history || history.length === 0) return {};
    return {
      voltage: history.map((p) => p.voltage),
      current: history.map((p) => p.current),
      temperature: history.map((p) => p.temperature),
      signal_strength: history.map((p) => p.signal_strength),
      altitude: history.map((p) => p.altitude),
      speed: history.map((p) => p.speed),
      battery: history.map((p) => p.battery),
    };
  }, [history]);

  return (
    <section className="dt-section" aria-label={DT_SECTION_TITLES.sensorDetails}>
      <div className="dt-section-header">
        <span className="section-icon">
          <Activity size={18} />
        </span>
        <h2>{DT_SECTION_TITLES.sensorDetails}</h2>
      </div>

      <div className="dt-sensor-groups">
        {SENSOR_GROUPS.map((group) => (
          <GlassCard
            key={group.subsystemKey}
            title={group.subsystemLabel}
            status="ONLINE"
            variant="default"
          >
            <div className="dt-sensor-rows">
              {group.sensors.map((sensor) => {
                const liveValue = sensor.getValue(telemetry, systemMetrics);
                const status = sensor.getStatus(liveValue);
                const predValue = liveValue + sensor.predictedOffset;
                const isDiverged = Math.abs(liveValue - predValue) > Math.abs(sensor.predictedOffset) * 1.5;
                const sparkData = historyMap[sensor.historyKey as keyof typeof historyMap] ?? [];

                return (
                  <div key={sensor.key} className="dt-sensor-row">
                    {/* Sensor Name */}
                    <span className="dt-sensor-name">{sensor.label}</span>

                    {/* Actual vs Predicted */}
                    <div className="dt-sensor-values">
                      <span className="dt-sensor-actual">
                        {sensor.formatValue(liveValue)}
                      </span>
                      <span className={`dt-sensor-pred ${isDiverged ? 'diverged' : ''}`}>
                        (pred: {predValue.toFixed(1)})
                      </span>
                    </div>

                    {/* Status Dot */}
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                      <StatusBadge status={status} size="sm" />
                    </div>

                    {/* Mini Sparkline */}
                    <div className="dt-sensor-sparkline">
                      {sparkData.length > 2 && (
                        <Sparkline
                          data={sparkData}
                          color={healthColor(status)}
                          fillArea={false}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        ))}
      </div>
    </section>
  );
};

export default React.memo(SensorDetails);
