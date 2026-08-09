import type { TimeRangePreset } from '../types';

export const ANALYTICS_SECTION_TITLES = {
  header: 'Mission Intelligence & Analytics Command Center',
  kpi: 'Executive Intelligence & Mission KPIs',
  comparativeTrends: 'Multi-Metric Comparative Telemetry Trends',
  twinMatrix: 'Digital Twin & Subsystem Health Matrix',
  anomalyAnalytics: 'AI Anomaly & Detection Analytics',
  constellation: 'Constellation & Orbital Shell Performance',
  downlink: 'Ground Link & Downlink Throughput Analytics',
  correlation: 'Cross-Subsystem Telemetry Correlation Matrix',
  aiBrief: 'Executive AI Intelligence & Predictive Horizon',
  timeline: 'Unified Mission Event & Anomaly Timeline',
  actions: 'Intelligence Command & Report Generator Panel',
} as const;

export const TIME_RANGE_PRESETS: Array<{ label: string; value: TimeRangePreset }> = [
  { label: '1 Hour', value: '1H' },
  { label: '24 Hours', value: '24H' },
  { label: '7 Days', value: '7D' },
  { label: '30 Days', value: '30D' },
  { label: 'Lifetime', value: 'ALL' },
];

export const AVAILABLE_METRIC_SERIES = [
  { key: 'battery', label: 'Battery Charge (%)', color: 'var(--color-accent-green)' },
  { key: 'voltage', label: 'Bus Voltage (V)', color: 'var(--color-accent-blue)' },
  { key: 'temperature', label: 'Core Temp (°C)', color: 'var(--color-accent-amber)' },
  { key: 'signal_strength', label: 'RF Signal (dBm)', color: 'var(--color-accent-purple)' },
  { key: 'cpu_usage', label: 'CPU Load (%)', color: 'var(--color-accent-red)' },
] as const;

export const SUBSYSTEM_CORRELATIONS = [
  {
    id: 'corr-1',
    metricA: 'Core Temperature',
    metricB: 'CPU Load',
    coefficient: +0.84,
    strength: 'Strong Positive' as const,
    interpretation: 'High CPU processing load directly drives thermal radiator dissipation requirements.',
  },
  {
    id: 'corr-2',
    metricA: 'Battery Discharge',
    metricB: 'Payload Current Draw',
    coefficient: +0.92,
    strength: 'Strong Positive' as const,
    interpretation: 'Active optical payload imaging sessions consume ~3.8A, accelerating battery depth-of-discharge.',
  },
  {
    id: 'corr-3',
    metricA: 'Signal Attenuation',
    metricB: 'Orbital Altitude',
    coefficient: -0.45,
    strength: 'Moderate Positive' as const,
    interpretation: 'Lower orbital altitudes experience slight atmospheric RF attenuation during horizon passes.',
  },
  {
    id: 'corr-4',
    metricA: 'Gyro Drift',
    metricB: 'Angular Speed Variance',
    coefficient: +0.68,
    strength: 'Strong Positive' as const,
    interpretation: 'Reaction wheel desaturation maneuvers create transient rate gyro measurement noise.',
  },
];
