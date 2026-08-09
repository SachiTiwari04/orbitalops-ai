import type { StatusType } from '@/components/ui/StatusBadge/types';

export interface MissionConfig {
  activeMissionId: string;
  activeSatelliteId: string;
  timezone: string;
  unitSystem: 'METRIC' | 'IMPERIAL';
  coordinateFormat: 'DD' | 'DMS' | 'MGRS';
}

export interface TelemetryConfig {
  refreshIntervalSeconds: number;
  historyBufferSamples: number;
  liveStreamingEnabled: boolean;
  autoPauseInactiveTab: boolean;
}

export interface AIProviderOption {
  id: string;
  name: string;
  description: string;
  status: StatusType;
}

export interface AIConfig {
  activeProviderId: string;
  anomalyConfidenceThreshold: number; // 0.5 to 0.95
  recommendationSensitivity: 'LOW' | 'MEDIUM' | 'HIGH' | 'AGGRESSIVE';
  explainabilityNarrativeEnabled: boolean;
}

export interface AlertRuleConfig {
  criticalThresholdPercent: number;
  warningThresholdPercent: number;
  audioBleepsEnabled: boolean;
  autoAcknowledgeResolved: boolean;
  alertRetentionDays: number;
}

export interface GroundStationConfig {
  preferredStationIds: string[];
  autoHandoverElevationDeg: number;
  linkFrequencyPriority: 'X_BAND' | 'S_BAND' | 'KA_BAND';
  passAcquisitionBufferMinutes: number;
}

export interface SimulationConfig {
  defaultPresetKey: string;
  defaultSpeed: number;
  physicsPrecision: 'STANDARD' | 'HIGH_PRECISION';
  autoSopExecutionEnabled: boolean;
}

export interface AppearanceConfig {
  themeMode: 'DARK_GLASS' | 'HIGH_CONTRAST' | 'DEEP_SPACE';
  interfaceDensity: 'COMPACT' | 'COMFORTABLE' | 'SPACIOUS';
  microAnimationsEnabled: boolean;
  chartRenderingStyle: 'GLASS_GRADIENT' | 'SOLID_VECTOR';
}

export interface PlatformConfig {
  schemaVersion: string;
  lastUpdatedISO: string;
  mission: MissionConfig;
  telemetry: TelemetryConfig;
  ai: AIConfig;
  alerts: AlertRuleConfig;
  groundStation: GroundStationConfig;
  simulation: SimulationConfig;
  appearance: AppearanceConfig;
}

export interface SystemDiagnostics {
  backendPingMs: number | null;
  backendStatus: StatusType;
  databaseStatus: StatusType;
  aiEngineStatus: StatusType;
  telemetryStreamHz: number;
  buildVersion: string;
  environment: string;
}

export interface PresetProfileOption {
  id: string;
  name: string;
  description: string;
  config: PlatformConfig;
}
