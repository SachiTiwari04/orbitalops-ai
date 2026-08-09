// ============================================================================
// Telemetry Operations Console — Local Types
// Presentation-layer types for the Telemetry workspace.
// These do NOT duplicate backend types — they describe UI-specific shapes.
// ============================================================================

import type { StatusType } from '@/components/ui/StatusBadge/types';
import type { MetricTrend } from '@/components/ui/MetricCard/types';
import type { AlertVariant } from '@/components/ui/AlertBanner/types';
import type { AISeverity } from '@/ai/Models/interfaces';
import React from 'react';

// --- Mission Snapshot ---

export interface MetricDefinition {
  readonly key: string;
  readonly label: string;
  readonly unit: string;
  readonly icon: React.ReactNode;
  readonly decimals: number;
  readonly getValue: (telemetry: TelemetryValues) => number;
  readonly getStatus: (value: number) => StatusType;
  readonly getTrend: (current: number, previous: number | null) => MetricTrend;
  readonly valueColor?: string;
}

/** Subset of telemetry fields needed for metric display */
export interface TelemetryValues {
  battery: number;
  temperature: number;
  voltage: number;
  current: number;
  altitude: number;
  speed: number;
  signal_strength: number;
  cpu_usage: number;
  fuel_remaining: number;
  power_consumption: number;
}

// --- Telemetry Stream ---

export interface TelemetryPacket {
  id: string;
  timestamp: string;
  packetId: string;
  subsystem: string;
  parameter: string;
  value: number;
  unit: string;
  severity: AISeverity | 'NOMINAL';
  source: string;
  /** Raw hex representation for inspector */
  rawValue: string;
  /** Quality flag */
  qualityFlag: 'GOOD' | 'SUSPECT' | 'BAD' | 'INTERPOLATED';
}

// --- Packet Inspector ---

export interface PacketDetail {
  // Core fields
  timestamp: string;
  packetId: string;
  subsystem: string;
  sensor: string;
  // Engineering
  engineeringValue: string;
  rawValue: string;
  unit: string;
  qualityFlag: string;
  // Integrity
  packetIntegrity: string;
  sequenceNumber: string;
  latency: string;
  source: string;
  checksum: string;
  // Correlation
  digitalTwinCorrelation: string;
  aiInterpretation: string;
}

// --- Subsystem Health ---

export interface SubsystemConfig {
  readonly key: string;
  readonly label: string;
  readonly icon: React.ReactNode;
  /** Bounded offset from baseline health_score (-10 to +10 range) */
  readonly healthOffset: number;
  readonly description: string;
}

export interface SubsystemState {
  key: string;
  label: string;
  icon: React.ReactNode;
  healthPercent: number;
  status: StatusType;
  lastEvent: string;
  uptimeHours: number;
  anomalyCount: number;
}

// --- AI Operator Brief ---

export type PriorityLevel = 'ROUTINE' | 'ADVISORY' | 'CAUTION' | 'WARNING' | 'CRITICAL';

export interface OperatorBrief {
  missionSummary: string;
  overallHealth: number;
  healthState: string;
  highestRiskSubsystem: string;
  confidenceScore: number;
  nextAction: string;
  suggestedNextReview: string;
  operationalRecommendation: string;
  priorityLevel: PriorityLevel;
  riskTrend: MetricTrend;
}

// --- Timeline Severity Mapping ---

export interface TimelineSeverityMap {
  readonly [eventType: string]: {
    status: StatusType;
    variant: AlertVariant;
  };
}
