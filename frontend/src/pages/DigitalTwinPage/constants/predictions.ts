import type { PredictionInterval } from '../types';

export const PREDICTION_INTERVALS: readonly PredictionInterval[] = [
  { label: 'Now', offsetSeconds: 0, confidenceDecay: 1.0 },
  { label: '+30 min', offsetSeconds: 1800, confidenceDecay: 0.95 },
  { label: '+1 hour', offsetSeconds: 3600, confidenceDecay: 0.88 },
  { label: '+6 hours', offsetSeconds: 21600, confidenceDecay: 0.72 },
  { label: '+12 hours', offsetSeconds: 43200, confidenceDecay: 0.58 },
  { label: '+24 hours', offsetSeconds: 86400, confidenceDecay: 0.42 },
] as const;

export const HEALTH_THRESHOLDS = {
  CRITICAL: 50,
  WARNING: 75,
  NOMINAL: 90,
} as const;
