export type TimeRangePreset = '1H' | '24H' | '7D' | '30D' | 'ALL';

export interface AnalyticsFilterState {
  timeRange: TimeRangePreset;
  selectedSatelliteId: string | null;
  activeMetricKeys: string[];
}

export interface SubsystemCorrelationItem {
  id: string;
  metricA: string;
  metricB: string;
  coefficient: number;
  strength: 'Strong Positive' | 'Moderate Positive' | 'Strong Negative' | 'Negligible';
  interpretation: string;
}

export interface AnomalySeverityDistribution {
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  count: number;
  percentage: number;
}

export interface FailureHorizonItem {
  id: string;
  metric: string;
  subsystem: string;
  predictedTimeframe: string;
  confidence: number;
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  mitigationSummary: string;
}

export interface ReportExportConfig {
  reportTitle: string;
  format: 'pdf' | 'html' | 'csv' | 'json';
  includeTelemetry: boolean;
  includeTwinHealth: boolean;
  includeAIRecommendations: boolean;
  timeRange: TimeRangePreset;
}
