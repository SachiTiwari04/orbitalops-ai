import { TelemetryHistoryPoint } from '@/types';
import { AIPrediction } from '../Models/interfaces';
import { TrendAnalyzer } from '../Analysis/TrendAnalyzer';

export class PredictiveModels {
  
  /**
   * Predicts battery depletion time and creates an AIPrediction record.
   */
  static predictBattery(history: TelemetryHistoryPoint[]): AIPrediction | null {
    if (history.length < 10) return null; // Need sufficient data
    
    // Look back over the last 120 seconds
    const trend = TrendAnalyzer.analyzeTrend(history, 'battery', 120);
    const currentValue = history[history.length - 1]!.battery;

    if (trend.slopePerSecond >= 0) {
      return null; // Charging or stable
    }

    // slope is negative. seconds until 20% threshold
    const criticalThreshold = 20;
    
    if (currentValue <= criticalThreshold) {
      return null; // Already critical
    }

    const secondsUntilCritical = (criticalThreshold - currentValue) / trend.slopePerSecond;
    const projectedTime = Math.round(secondsUntilCritical);

    // Calculate confidence based on variance (lower variance = higher confidence)
    let confidence = 0.95 - (trend.variance * 0.05);
    confidence = Math.max(0.5, Math.min(confidence, 0.99));

    // Cap prediction horizon at 24 hours (86400s) to avoid absurd projections from micro-drains
    if (projectedTime > 86400 || projectedTime < 0) return null;

    const mins = Math.round(projectedTime / 60);

    return {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      metric: 'battery',
      predictedValue: criticalThreshold,
      predictionHorizonSeconds: projectedTime,
      confidence,
      explanation: `Projected battery level will reach ${criticalThreshold}% in approximately ${mins} minutes.`,
      supportingEvidence: `Battery is decreasing at a rate of ${Math.abs(trend.slopePerSecond * 60).toFixed(2)}% per minute over the last 2 minutes.`
    };
  }

  /**
   * Predicts if temperature will violate thresholds
   */
  static predictTemperature(history: TelemetryHistoryPoint[]): AIPrediction | null {
    if (history.length < 10) return null;

    const trend = TrendAnalyzer.analyzeTrend(history, 'temperature', 120);
    const currentValue = history[history.length - 1]!.temperature;

    if (trend.slopePerSecond <= 0) {
      return null; // Cooling or stable
    }

    const warningThreshold = 35;
    if (currentValue >= warningThreshold) return null; // Already violating

    const secondsUntilWarning = (warningThreshold - currentValue) / trend.slopePerSecond;
    if (secondsUntilWarning > 3600) return null; // Only alert if within 1 hour

    const mins = Math.round(secondsUntilWarning / 60);
    let confidence = 0.90 - (trend.variance * 0.02);
    confidence = Math.max(0.4, Math.min(confidence, 0.95));

    return {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      metric: 'temperature',
      predictedValue: warningThreshold,
      predictionHorizonSeconds: Math.round(secondsUntilWarning),
      confidence,
      explanation: `Temperature projected to exceed safe threshold (${warningThreshold}°C) in ${mins} minutes.`,
      supportingEvidence: `Current thermal rise is ${Math.abs(trend.slopePerSecond * 60).toFixed(2)}°C per minute.`
    };
  }
}
