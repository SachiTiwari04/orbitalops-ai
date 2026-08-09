import type { StatusType } from '@/components/ui/StatusBadge/types';

export type SimulationPresetKey =
  | 'SOLAR_DEGRADATION'
  | 'THERMAL_SPIKE'
  | 'COMM_BLACKOUT'
  | 'ADCS_FAILURE'
  | 'SAFE_MODE';

export interface ScenarioParameters {
  solarEfficiencyPercent: number; // 0 to 100
  batteryDegradationOffset: number; // 0 to 50
  thermalOffsetCelsius: number; // 0 to 30
  commBlackoutDurationHours: number; // 0 to 24
  adcsTorqueLossPercent: number; // 0 to 100
  forceSafeMode: boolean;
}

export interface SimulatedTelemetryPoint {
  timestamp: string;
  minuteOffset: number;
  actualBattery: number;
  simulatedBattery: number;
  actualVoltage: number;
  simulatedVoltage: number;
  actualTemperature: number;
  simulatedTemperature: number;
  actualSignal: number;
  simulatedSignal: number;
  healthScore: number;
}

export interface SimulationImpactAnalysis {
  baselineHealthScore: number;
  simulatedHealthScore: number;
  survivabilityHorizonHours: number;
  minBatterySocPercent: number;
  maxThermalSpikeCelsius: number;
  downlinkDataLossGb: number;
  recoveryProbabilityPercent: number;
  primaryFailureCascade: string;
  secondaryHazards: string[];
  riskSeverity: StatusType;
}

export interface RecoveryStep {
  id: string;
  title: string;
  description: string;
  powerDeltaW: number;
  thermalDeltaC: number;
  recoveryProbabilityBoost: number;
  isRequired: boolean;
}

export interface ScenarioHistoryItem {
  id: string;
  presetName: string;
  dateExecuted: string;
  parametersSummary: string;
  healthImpact: string;
  recoveryStatus: StatusType;
  rawParams: ScenarioParameters;
}

export interface PlaybackState {
  isPlaying: boolean;
  currentMinute: number;
  maxMinutes: number;
  speed: number;
}
