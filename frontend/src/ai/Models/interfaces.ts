export type AISeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export interface AIAnomaly {
  id: string;
  timestamp: string;
  severity: AISeverity;
  metric: string;
  confidence: number; // 0 to 1
  probableCause: string;
  recommendedAction: string;
  description: string;
}

export interface AIPrediction {
  id: string;
  timestamp: string;
  metric: string;
  predictedValue: number;
  predictionHorizonSeconds: number;
  confidence: number; // 0 to 1
  explanation: string;
  supportingEvidence: string;
}

export interface AIRecommendation {
  id: string;
  timestamp: string;
  severity: AISeverity;
  action: string;
  explanation: string;
  confidence: number;
}

export interface AIHealthScore {
  score: number; // 0 to 100
  state: 'Excellent' | 'Good' | 'Monitor' | 'Warning' | 'Critical';
  factors: {
    battery: number;
    thermal: number;
    signal: number;
    stability: number;
    digitalTwin: number;
  };
  explanation: string;
}

export interface CopilotTelemetrySnapshot {
  battery: number;
  healthScore: number;
  signalStrength: number;
  temperature: number;
  orbit: string;
  status: 'NOMINAL' | 'WARNING' | 'CRITICAL';
}

export interface CopilotResponse {
  query: string;
  severity: 'NOMINAL' | 'WARNING' | 'CRITICAL';
  statusSummary: string;
  conclusion: string;
  supportingTelemetry: string;
  telemetrySnapshot: CopilotTelemetrySnapshot;
  reasoning: string;
  confidenceScore: number; // 0 to 100
  recommendedAction: string | null;
  timestamp: string;
}
