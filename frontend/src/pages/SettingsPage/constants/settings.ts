import type { PlatformConfig, AIProviderOption } from '../types';

export const SETTINGS_SECTION_TITLES = {
  header: 'Operations Configuration Center',
  mission: 'Mission & Spacecraft Parameters',
  telemetry: 'Telemetry Engine & Data Buffer',
  ai: 'AI Intelligence & Anomaly Engine',
  alerts: 'Alert Rules & Notification Channels',
  groundStation: 'Ground Station Tracking Preferences',
  simulation: 'Simulation Engine & SOP Defaults',
  appearance: 'Appearance, Theme & Interface Density',
  diagnostics: 'Live System Diagnostics & API Health',
  about: 'About OrbitalOps AI Platform',
  actions: 'Configuration Preset & File Operations',
} as const;

export const DEFAULT_PLATFORM_CONFIG: PlatformConfig = {
  schemaVersion: '1.0.0',
  lastUpdatedISO: new Date().toISOString(),
  mission: {
    activeMissionId: 'OPS-MISSION-ALPHA-1',
    activeSatelliteId: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    timezone: 'UTC',
    unitSystem: 'METRIC',
    coordinateFormat: 'DD',
  },
  telemetry: {
    refreshIntervalSeconds: 1,
    historyBufferSamples: 300,
    liveStreamingEnabled: true,
    autoPauseInactiveTab: true,
  },
  ai: {
    activeProviderId: 'provider-antigravity',
    anomalyConfidenceThreshold: 0.85,
    recommendationSensitivity: 'HIGH',
    explainabilityNarrativeEnabled: true,
  },
  alerts: {
    criticalThresholdPercent: 90,
    warningThresholdPercent: 75,
    audioBleepsEnabled: true,
    autoAcknowledgeResolved: false,
    alertRetentionDays: 30,
  },
  groundStation: {
    preferredStationIds: ['GS-HOU', 'GS-BLR'],
    autoHandoverElevationDeg: 10,
    linkFrequencyPriority: 'X_BAND',
    passAcquisitionBufferMinutes: 5,
  },
  simulation: {
    defaultPresetKey: 'SOLAR_DEGRADATION',
    defaultSpeed: 1,
    physicsPrecision: 'HIGH_PRECISION',
    autoSopExecutionEnabled: false,
  },
  appearance: {
    themeMode: 'DARK_GLASS',
    interfaceDensity: 'COMFORTABLE',
    microAnimationsEnabled: true,
    chartRenderingStyle: 'GLASS_GRADIENT',
  },
};

export const TIMEZONE_OPTIONS = [
  { label: 'UTC (Coordinated Universal Time)', value: 'UTC' },
  { label: 'EST (Eastern Standard Time - UTC-5)', value: 'EST' },
  { label: 'PST (Pacific Standard Time - UTC-8)', value: 'PST' },
  { label: 'IST (Indian Standard Time - UTC+5:30)', value: 'IST' },
  { label: 'CET (Central European Time - UTC+1)', value: 'CET' },
];

export const DYNAMIC_AI_PROVIDERS: AIProviderOption[] = [
  {
    id: 'provider-antigravity',
    name: 'OrbitalOps Antigravity Deep Engine',
    description: 'Primary aerospace ML pipeline with multi-variable anomaly detection.',
    status: 'ONLINE',
  },
  {
    id: 'provider-gemini-pro',
    name: 'Gemini Flash 1.5 Pro Aerospace',
    description: 'High-throughput LLM for natural language telemetry explainability.',
    status: 'ONLINE',
  },
  {
    id: 'provider-rule-engine',
    name: 'Deterministic Fallback Rule-Engine',
    description: 'Ultra-low latency offline rule validation for contingency modes.',
    status: 'ONLINE',
  },
];
