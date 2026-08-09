import React from 'react';
import { Battery, Thermometer, Zap, Gauge, Signal, Mountain, Fuel, Cpu } from 'lucide-react';
import type { StatusType } from '@/components/ui/StatusBadge/types';
import type { MetricTrend } from '@/components/ui/MetricCard/types';
import type { MetricDefinition, TelemetryValues } from '../types';

export const PLACEHOLDER_FUEL_PERCENTAGE = 72.4;

function defaultTrend(current: number, previous: number | null): MetricTrend {
  if (previous === null) return 'stable';
  const delta = current - previous;
  if (Math.abs(delta) < 0.5) return 'stable';
  return delta > 0 ? 'up' : 'down';
}

export const METRIC_DEFINITIONS: readonly MetricDefinition[] = [
  {
    key: 'battery',
    label: 'Battery',
    unit: '%',
    icon: React.createElement(Battery, { size: 20 }),
    decimals: 0,
    getValue: (t: TelemetryValues) => t.battery,
    getStatus: (v: number): StatusType => v > 60 ? 'ONLINE' : v > 30 ? 'WARNING' : 'CRITICAL',
    getTrend: defaultTrend,
    valueColor: '#00e699',
  },
  {
    key: 'temperature',
    label: 'Temperature',
    unit: '°C',
    icon: React.createElement(Thermometer, { size: 20 }),
    decimals: 1,
    getValue: (t: TelemetryValues) => t.temperature,
    getStatus: (v: number): StatusType => v < 35 && v > -5 ? 'ONLINE' : v < 40 ? 'WARNING' : 'CRITICAL',
    getTrend: defaultTrend,
    valueColor: '#00d4ff',
  },
  {
    key: 'power',
    label: 'Power',
    unit: 'W',
    icon: React.createElement(Zap, { size: 20 }),
    decimals: 0,
    getValue: (t: TelemetryValues) => t.power_consumption,
    getStatus: (v: number): StatusType => v < 180 ? 'ONLINE' : v < 200 ? 'WARNING' : 'CRITICAL',
    getTrend: defaultTrend,
    valueColor: '#ffaa00',
  },
  {
    key: 'velocity',
    label: 'Velocity',
    unit: 'm/s',
    icon: React.createElement(Gauge, { size: 20 }),
    decimals: 0,
    getValue: (t: TelemetryValues) => t.speed,
    getStatus: (v: number): StatusType => v > 7400 && v < 7900 ? 'ONLINE' : 'WARNING',
    getTrend: defaultTrend,
    valueColor: '#ffffff',
  },
  {
    key: 'signal',
    label: 'Signal Strength',
    unit: 'dBm',
    icon: React.createElement(Signal, { size: 20 }),
    decimals: 0,
    getValue: (t: TelemetryValues) => t.signal_strength,
    getStatus: (v: number): StatusType => v > 70 ? 'ONLINE' : v > 50 ? 'WARNING' : 'CRITICAL',
    getTrend: defaultTrend,
    valueColor: '#aa77ff',
  },
  {
    key: 'altitude',
    label: 'Altitude',
    unit: 'km',
    icon: React.createElement(Mountain, { size: 20 }),
    decimals: 1,
    getValue: (t: TelemetryValues) => t.altitude,
    getStatus: (v: number): StatusType => v > 380 && v < 430 ? 'ONLINE' : 'WARNING',
    getTrend: defaultTrend,
    valueColor: '#3399ff',
  },
  {
    key: 'fuel',
    label: 'Fuel Remaining',
    unit: '%',
    icon: React.createElement(Fuel, { size: 20 }),
    decimals: 1,
    getValue: (t: TelemetryValues) => t.fuel_remaining,
    getStatus: (v: number): StatusType => v > 50 ? 'ONLINE' : v > 20 ? 'WARNING' : 'CRITICAL',
    getTrend: defaultTrend,
    valueColor: '#00e5ff',
  },
  {
    key: 'cpu',
    label: 'CPU Usage',
    unit: '%',
    icon: React.createElement(Cpu, { size: 20 }),
    decimals: 0,
    getValue: (t: TelemetryValues) => t.cpu_usage,
    getStatus: (v: number): StatusType => v < 70 ? 'ONLINE' : v < 85 ? 'WARNING' : 'CRITICAL',
    getTrend: defaultTrend,
    valueColor: '#ff8800',
  },
] as const;

export const STREAM_PARAMETERS = [
  { parameter: 'Battery Level', subsystem: 'EPS', unit: '%', field: 'battery' as const },
  { parameter: 'Temperature', subsystem: 'TCS', unit: '°C', field: 'temperature' as const },
  { parameter: 'Bus Voltage', subsystem: 'EPS', unit: 'V', field: 'voltage' as const },
  { parameter: 'Bus Current', subsystem: 'EPS', unit: 'A', field: 'current' as const },
  { parameter: 'Signal Strength', subsystem: 'COMMS', unit: 'dBm', field: 'signal_strength' as const },
  { parameter: 'Altitude', subsystem: 'GNC', unit: 'km', field: 'altitude' as const },
  { parameter: 'Orbital Velocity', subsystem: 'GNC', unit: 'm/s', field: 'speed' as const },
] as const;

export const MAX_PACKET_HISTORY = 100;
