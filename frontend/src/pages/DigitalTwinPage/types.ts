import React from 'react';
import type { StatusType } from '@/components/ui/StatusBadge/types';
import type { MetricTrend } from '@/components/ui/MetricCard/types';
import type { AlertVariant } from '@/components/ui/AlertBanner/types';
import type { TelemetryRecord } from '@/types';

export interface SubsystemDefinition {
  readonly key: string;
  readonly label: string;
  readonly icon: React.ReactNode;
  readonly healthOffset: number;
  readonly description: string;
  readonly primaryTelemetryField: keyof TelemetryRecord | 'cpu_usage';
  readonly unit: string;
}

export interface SubsystemHealthState {
  key: string;
  label: string;
  icon: React.ReactNode;
  healthPercent: number;
  status: StatusType;
  lastEvent: string;
  uptimeHours: number;
  anomalyCount: number;
  riskLabel: 'Low Risk' | 'Moderate' | 'Elevated' | 'Critical';
  currentReading: string;
  primaryField: string;
}

export interface SensorDefinition {
  readonly key: string;
  readonly label: string;
  readonly unit: string;
  readonly subsystemKey: string;
  readonly subsystemLabel: string;
  readonly getValue: (telemetry: TelemetryRecord | null, systemMetrics: any) => number;
  readonly formatValue: (value: number) => string;
  readonly getStatus: (value: number) => StatusType;
  readonly predictedOffset: number;
  readonly historyKey: string;
}

export interface SensorGroup {
  readonly subsystemKey: string;
  readonly subsystemLabel: string;
  readonly sensors: readonly SensorDefinition[];
}

export interface PredictionInterval {
  readonly label: string;
  readonly offsetSeconds: number;
  readonly confidenceDecay: number;
}

export interface PredictionDataPoint {
  timestamp: string;
  label: string;
  predicted: number;
  actual?: number;
  confidenceUpper: number;
  confidenceLower: number;
  isCritical: boolean;
}

export interface ActionChecklist {
  readonly steps: readonly string[];
  readonly estimatedDuration: string;
  readonly affectedSubsystem: string;
  readonly expectedImprovement: string;
  readonly rollbackProcedure: string;
}

export interface EventCategoryConfig {
  readonly key: string;
  readonly label: string;
  readonly icon: React.ReactNode;
  readonly defaultStatus: StatusType;
}

export interface CategorizedTimelineEvent {
  id: string;
  timestamp: string;
  title: string;
  description?: string;
  status: StatusType;
  category: string;
  icon: React.ReactNode;
}
