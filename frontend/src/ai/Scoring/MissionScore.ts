import { TelemetryHistoryPoint, DigitalTwinState } from '@/types';
import { AIHealthScore, AIAnomaly, AIPrediction } from '../Models/interfaces';

export class MissionScore {
  static calculateScore(
    history: TelemetryHistoryPoint[],
    digitalTwin: DigitalTwinState | null,
    anomalies: AIAnomaly[],
    predictions: AIPrediction[]
  ): AIHealthScore {
    let score = 100;
    
    // Default sub-factors (1.0 = perfect)
    const factors = {
      battery: 1.0,
      thermal: 1.0,
      signal: 1.0,
      stability: 1.0,
      digitalTwin: 1.0
    };

    if (history.length === 0) {
      return {
        score: 0,
        state: 'Critical',
        factors: { battery: 0, thermal: 0, signal: 0, stability: 0, digitalTwin: 0 },
        explanation: 'No telemetry available.'
      };
    }

    const latest = history[history.length - 1]!;

    // 1. Digital Twin factor (Max 30 points)
    if (digitalTwin) {
      factors.digitalTwin = digitalTwin.health_score / 100;
      score -= (1 - factors.digitalTwin) * 30;
    }

    // 2. Telemetry direct factor
    if (latest.battery < 50) factors.battery = latest.battery / 100;
    if (latest.signal_strength < 60) factors.signal = latest.signal_strength / 100;
    if (latest.temperature > 30) factors.thermal = Math.max(0, 1 - ((latest.temperature - 30) / 20));
    
    score -= (1 - factors.battery) * 15;
    score -= (1 - factors.signal) * 15;
    score -= (1 - factors.thermal) * 10;

    // 3. Anomalies & Stability factor (Max 15 points)
    const criticalAnomalies = anomalies.filter(a => a.severity === 'CRITICAL').length;
    const warningAnomalies = anomalies.filter(a => a.severity === 'WARNING').length;
    
    factors.stability = Math.max(0, 1 - (criticalAnomalies * 0.5 + warningAnomalies * 0.2));
    score -= (1 - factors.stability) * 15;

    // 4. Prediction Penalty (Max 15 points)
    let predictionPenalty = 0;
    predictions.forEach(p => {
      // Penalty scales inversely with horizon (closer predictions hurt more) and directly with confidence
      const closenessFactor = Math.max(0, 1 - (p.predictionHorizonSeconds / 7200)); // Within 2 hours
      predictionPenalty += closenessFactor * p.confidence * 10;
    });
    score -= Math.min(15, predictionPenalty);

    // Bound the score
    score = Math.max(0, Math.min(100, Math.round(score)));

    let state: AIHealthScore['state'] = 'Excellent';
    let explanation = 'All systems nominal and stable.';

    if (score < 50) {
      state = 'Critical';
      explanation = 'Multiple subsystems failing or impending critical failures predicted.';
    } else if (score < 70) {
      state = 'Warning';
      explanation = 'Anomalies detected. Immediate operator attention recommended.';
    } else if (score < 85) {
      state = 'Monitor';
      explanation = 'Minor deviations from nominal operations. Keep watch.';
    } else if (score < 95) {
      state = 'Good';
      explanation = 'Systems nominal with slight fluctuations.';
    }

    return {
      score,
      state,
      factors,
      explanation
    };
  }
}
