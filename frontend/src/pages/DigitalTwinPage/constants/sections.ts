import React from 'react';
import {
  HeartPulse,
  AlertTriangle,
  Navigation,
  Wrench,
  Radio,
  ShieldCheck,
  Download,
} from 'lucide-react';
import type { ActionChecklist, EventCategoryConfig } from '../types';
import type { StatusType } from '@/components/ui/StatusBadge/types';

export const DT_SECTION_TITLES = {
  missionOverview: 'Mission Overview & Digital Twin KPIs',
  twinVisualization: 'Digital Twin 3D Spatial Rendering',
  twinSummary: 'Spacecraft State Summary',
  subsystemHealth: 'Subsystem Diagnostics & Risk Analysis',
  predictionTimeline: 'Health Trend Forecast & Confidence Envelope',
  aiDiagnosis: 'AI Anomaly Intelligence & Root Cause Analysis',
  recommendedActions: 'Operator Action Plan & Standard Operating Procedures',
  historicalEvolution: 'Mission Timeline & Operational Events',
  sensorDetails: 'Live Sensor Telemetry Matrix',
} as const;

export const DT_PLACEHOLDERS = {
  noTwinData: 'Awaiting Digital Twin calculation engine...',
  noAnomalies: 'No anomalies detected — spacecraft operational parameters nominal.',
  noActions: 'No corrective actions required — all subsystems within nominal bounds.',
  noTimeline: 'No mission events recorded yet.',
  analyzing: 'Digital Twin AI engine assessing health vectors...',
} as const;

export const STANDARD_OPERATING_PROCEDURES: Record<string, ActionChecklist> = {
  battery: {
    steps: [
      'Disable non-essential payload instruments (Payload Instrument Bus 2).',
      'Verify solar array orientation relative to sun vector via ADCS telemetry.',
      'Check bus regulator current draw and verify solar array charge rate.',
      'Schedule emergency power management review before next eclipse pass.',
    ],
    estimatedDuration: '15-20 min',
    affectedSubsystem: 'EPS / Battery Storage',
    expectedImprovement: 'Est. +12-18% battery charge retention per orbit',
    rollbackProcedure: 'Re-enable payload if battery exceeds 75% threshold.',
  },
  temperature: {
    steps: [
      'Activate secondary thermal radiator fluid pump.',
      'Command S-band transmitter power reduction from High (10W) to Medium (5W).',
      'Adjust spacecraft attitude pitch +5° to minimize direct solar flux on radiator panel.',
      'Monitor CPU core temperature for 3 consecutive telemetry frames.',
    ],
    estimatedDuration: '10 min',
    affectedSubsystem: 'TCS / Thermal Control',
    expectedImprovement: 'Est. -4.5°C thermal reduction within 12 minutes',
    rollbackProcedure: 'Revert attitude trim if GNC pointing error exceeds 0.05°.',
  },
  signal_strength: {
    steps: [
      'Trigger automated antenna feed re-pointing to active ground station coordinates.',
      'Increase X-band downlink transmitter gain (+3 dB).',
      'Check RF low-noise amplifier (LNA) voltage and temperature telemetry.',
      'Request link margin report from Svalbard / Bangalore ground station node.',
    ],
    estimatedDuration: '5 min',
    affectedSubsystem: 'COMMS / RF Transceiver',
    expectedImprovement: 'Est. +8-12 dBm signal margin recovery',
    rollbackProcedure: 'Restore default transmitter power if temperature exceeds 35°C.',
  },
  altitude: {
    steps: [
      'Calculate orbital decay rate using GNSS precision ephemeris.',
      'Prepare cold-gas thruster burn plan for orbital altitude maintenance.',
      'Verify reaction wheel momentum dumping prior to thruster ignition.',
      'Execute 1.2 m/s delta-V prograde burn sequence during next ground pass.',
    ],
    estimatedDuration: '45 min',
    affectedSubsystem: 'GNC / Propulsion',
    expectedImprovement: 'Est. +2.4 km altitude restoration',
    rollbackProcedure: 'Abort thruster sequence if attitude error exceeds 0.2°.',
  },
  default: {
    steps: [
      'Review live sensor telemetry matrix for out-of-spec parameters.',
      'Cross-examine Digital Twin computed health score against raw telemetry.',
      'Verify communications link status and issue telemetry ping request.',
      'Log anomaly incident report in Mission Operations logbook.',
    ],
    estimatedDuration: '10 min',
    affectedSubsystem: 'Spacecraft Operations',
    expectedImprovement: 'State verification and telemetry confirmation',
    rollbackProcedure: 'Maintain current operational configuration.',
  },
};

export const EVENT_CATEGORIES: Record<string, EventCategoryConfig> = {
  HEALTH_CHANGE: {
    key: 'HEALTH_CHANGE',
    label: 'Health Change',
    icon: React.createElement(HeartPulse, { size: 16 }),
    defaultStatus: 'WARNING',
  },
  ANOMALY: {
    key: 'ANOMALY',
    label: 'Anomaly Detection',
    icon: React.createElement(AlertTriangle, { size: 16 }),
    defaultStatus: 'CRITICAL',
  },
  MANEUVER: {
    key: 'MANEUVER',
    label: 'Orbital Maneuver',
    icon: React.createElement(Navigation, { size: 16 }),
    defaultStatus: 'INFO',
  },
  MAINTENANCE: {
    key: 'MAINTENANCE',
    label: 'Subsystem Maintenance',
    icon: React.createElement(Wrench, { size: 16 }),
    defaultStatus: 'INFO',
  },
  GROUND_PASS: {
    key: 'GROUND_PASS',
    label: 'Ground Station Pass',
    icon: React.createElement(Radio, { size: 16 }),
    defaultStatus: 'ONLINE',
  },
  RECOVERY: {
    key: 'RECOVERY',
    label: 'System Recovery',
    icon: React.createElement(ShieldCheck, { size: 16 }),
    defaultStatus: 'ONLINE',
  },
  DATA_TRANSFER: {
    key: 'DATA_TRANSFER',
    label: 'Payload Data Downlink',
    icon: React.createElement(Download, { size: 16 }),
    defaultStatus: 'ONLINE',
  },
};
