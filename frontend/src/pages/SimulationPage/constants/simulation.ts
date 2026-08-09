import type { SimulationPresetKey, ScenarioParameters, RecoveryStep } from '../types';

export const SIMULATION_SECTION_TITLES = {
  header: 'Mission Simulation & What-If Analysis Center',
  kpi: 'Scenario KPI & Impact Overview',
  scene3d: '3D Orbital Trajectory Simulation Canvas',
  builder: 'Interactive Scenario Builder & Parameter Tuning',
  playback: 'Simulation Timeline Playback Controls',
  telemetryComparison: 'Actual vs Simulated Telemetry Overlay',
  aiImpact: 'AI Impact Analysis & Failure Horizon Engine',
  recovery: 'Recommended Recovery SOP & Action Planner',
  tradeoff: 'Simulation Trade-Off & Risk Margin Dashboard',
  history: 'Scenario History & Comparative Log',
  actions: 'Simulation Command & Export Operations',
} as const;

export const DEFAULT_SCENARIO_PARAMS: ScenarioParameters = {
  solarEfficiencyPercent: 100,
  batteryDegradationOffset: 0,
  thermalOffsetCelsius: 0,
  commBlackoutDurationHours: 0,
  adcsTorqueLossPercent: 0,
  forceSafeMode: false,
};

export const PRESET_SCENARIOS: Array<{
  key: SimulationPresetKey;
  label: string;
  description: string;
  params: ScenarioParameters;
}> = [
  {
    key: 'SOLAR_DEGRADATION',
    label: 'Solar Array Degradation (-30%)',
    description: 'Models a 30% reduction in photovoltaic generation during sunlit orbit phases.',
    params: {
      solarEfficiencyPercent: 70,
      batteryDegradationOffset: 12,
      thermalOffsetCelsius: 2,
      commBlackoutDurationHours: 0,
      adcsTorqueLossPercent: 0,
      forceSafeMode: false,
    },
  },
  {
    key: 'THERMAL_SPIKE',
    label: 'Battery Cell Thermal Runaway (55°C)',
    description: 'Simulates radiator cooling degradation resulting in a +22°C core thermal spike.',
    params: {
      solarEfficiencyPercent: 95,
      batteryDegradationOffset: 25,
      thermalOffsetCelsius: 22,
      commBlackoutDurationHours: 0,
      adcsTorqueLossPercent: 10,
      forceSafeMode: false,
    },
  },
  {
    key: 'COMM_BLACKOUT',
    label: 'Ground Station Comm Loss (12h)',
    description: 'Simulates a 12-hour total loss of downlink tracking and ground control passes.',
    params: {
      solarEfficiencyPercent: 100,
      batteryDegradationOffset: 0,
      thermalOffsetCelsius: 5,
      commBlackoutDurationHours: 12,
      adcsTorqueLossPercent: 0,
      forceSafeMode: false,
    },
  },
  {
    key: 'ADCS_FAILURE',
    label: 'ADCS Reaction Wheel Failure',
    description: 'Models a 75% loss of reaction wheel control torque causing rate gyro drift.',
    params: {
      solarEfficiencyPercent: 80,
      batteryDegradationOffset: 10,
      thermalOffsetCelsius: 8,
      commBlackoutDurationHours: 0,
      adcsTorqueLossPercent: 75,
      forceSafeMode: false,
    },
  },
  {
    key: 'SAFE_MODE',
    label: 'Emergency Safe Mode Entry',
    description: 'Forces Spacecraft Autonomous Safe Mode with payload load shedding.',
    params: {
      solarEfficiencyPercent: 100,
      batteryDegradationOffset: 0,
      thermalOffsetCelsius: -5,
      commBlackoutDurationHours: 0,
      adcsTorqueLossPercent: 0,
      forceSafeMode: true,
    },
  },
];

export const DEFAULT_RECOVERY_STEPS: RecoveryStep[] = [
  {
    id: 'step-1',
    title: 'Shed Non-Essential Optical Payload Load (-45W)',
    description: 'De-energize payload imaging sensors during eclipse phase to preserve battery SOC.',
    powerDeltaW: -45,
    thermalDeltaC: -3.5,
    recoveryProbabilityBoost: 18,
    isRequired: true,
  },
  {
    id: 'step-2',
    title: 'Re-Orient Solar Array Vector (+12° Pitch)',
    description: 'Optimize solar cell incidence angle relative to sun vector during sunlit phase.',
    powerDeltaW: +30,
    thermalDeltaC: -1.0,
    recoveryProbabilityBoost: 15,
    isRequired: false,
  },
  {
    id: 'step-3',
    title: 'Switch COMMS Transmitter to Low-Power Beacon',
    description: 'Reduce S-Band RF output power from 20W to 5W beacon mode to lower thermal load.',
    powerDeltaW: -15,
    thermalDeltaC: -4.0,
    recoveryProbabilityBoost: 12,
    isRequired: false,
  },
  {
    id: 'step-4',
    title: 'Engage Auxiliary Reaction Wheel Assembly 2',
    description: 'Activate redundant backup momentum wheel to restore 3-axis attitude stability.',
    powerDeltaW: +10,
    thermalDeltaC: +0.5,
    recoveryProbabilityBoost: 20,
    isRequired: false,
  },
];
