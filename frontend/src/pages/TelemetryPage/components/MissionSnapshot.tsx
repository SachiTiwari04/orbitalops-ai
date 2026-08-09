import React, { useMemo } from 'react';
import { Camera } from 'lucide-react';
import { MetricCard, MetricGrid } from '@/components/ui';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { METRIC_DEFINITIONS, SECTION_TITLES, PLACEHOLDER_FUEL_PERCENTAGE } from '../constants';
import type { TelemetryValues } from '../types';

/**
 * MissionSnapshot
 *
 * "Is my satellite healthy?"
 * Displays 8 key mission metrics using MetricCard components.
 * Derives all values from TelemetryContext without business logic.
 */
const MissionSnapshot: React.FC = () => {
  const { telemetry, systemMetrics, history } = useTelemetry();

  const isLoading = !telemetry;

  // Compose a flat TelemetryValues object from available contexts
  const currentValues: TelemetryValues = useMemo(() => {
    if (!telemetry) {
      return {
        battery: 0, temperature: 0, voltage: 0, current: 0,
        altitude: 0, speed: 0, signal_strength: 0,
        cpu_usage: 0, fuel_remaining: 0, power_consumption: 0,
      };
    }
    return {
      battery: telemetry.battery,
      temperature: telemetry.temperature,
      voltage: telemetry.voltage,
      current: telemetry.current,
      altitude: telemetry.altitude,
      speed: telemetry.speed,
      signal_strength: telemetry.signal_strength,
      cpu_usage: systemMetrics.cpu_usage,
      fuel_remaining: PLACEHOLDER_FUEL_PERCENTAGE, // Placeholder — no fuel field in TelemetryRecord yet
      power_consumption: systemMetrics.power_consumption,
    };
  }, [telemetry, systemMetrics]);

  // Get previous values for trend calculation
  const previousValues: TelemetryValues | null = useMemo(() => {
    if (history.length < 2) return null;
    const prev = history[history.length - 2];
    if (!prev) return null;
    return {
      battery: prev.battery,
      temperature: prev.temperature,
      voltage: prev.voltage,
      current: prev.current,
      altitude: prev.altitude,
      speed: prev.speed,
      signal_strength: prev.signal_strength,
      cpu_usage: systemMetrics.cpu_usage, // no history for system metrics
      fuel_remaining: PLACEHOLDER_FUEL_PERCENTAGE,
      power_consumption: systemMetrics.power_consumption,
    };
  }, [history, systemMetrics]);

  return (
    <section
      className="telemetry-section"
      aria-label={SECTION_TITLES.missionSnapshot}
    >
      <div className="telemetry-section-header">
        <span className="section-icon">
          <Camera size={18} />
        </span>
        <h2>{SECTION_TITLES.missionSnapshot}</h2>
      </div>
      <MetricGrid>
        {METRIC_DEFINITIONS.map((metric) => {
          const value = metric.getValue(currentValues);
          const prevValue = previousValues
            ? metric.getValue(previousValues)
            : null;

          return (
            <MetricCard
              key={metric.key}
              icon={metric.icon}
              label={metric.label}
              value={value}
              unit={metric.unit}
              status={metric.getStatus(value)}
              trend={metric.getTrend(value, prevValue)}
              decimals={metric.decimals}
              loading={isLoading}
              valueColor={metric.valueColor}
            />
          );
        })}
      </MetricGrid>
    </section>
  );
};

export default React.memo(MissionSnapshot);
