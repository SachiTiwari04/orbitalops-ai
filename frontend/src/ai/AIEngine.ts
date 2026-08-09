import { TelemetryHistoryPoint, DigitalTwinState } from '@/types';
import { AIAnomaly, AIPrediction, AIRecommendation, AIHealthScore } from './Models/interfaces';
import { AnomalyDetector } from './Anomaly/AnomalyDetector';
import { PredictiveModels } from './Prediction/PredictiveModels';
import { RecommendationEngine } from './Recommendation/RecommendationEngine';
import { MissionScore } from './Scoring/MissionScore';

export interface AIEngineResult {
  anomalies: AIAnomaly[];
  predictions: AIPrediction[];
  recommendations: AIRecommendation[];
  healthScore: AIHealthScore;
}

export class AIEngine {
  /**
   * Synchronous, deterministic execution of the AI Intelligence pipeline.
   * In a real deployment, this could invoke WebWorkers or WebAssembly,
   * but is kept synchronous here and expected to be called via requestIdleCallback
   * or a non-blocking useEffect pattern.
   */
  static analyze(
    history: TelemetryHistoryPoint[],
    digitalTwin: DigitalTwinState | null
  ): AIEngineResult {
    // 1. Detect Anomalies
    const anomalies = AnomalyDetector.detectAnomalies(history);

    // 2. Generate Predictions
    const predictions: AIPrediction[] = [];
    const batPred = PredictiveModels.predictBattery(history);
    if (batPred) predictions.push(batPred);
    const tempPred = PredictiveModels.predictTemperature(history);
    if (tempPred) predictions.push(tempPred);

    // 3. Generate Recommendations
    const recommendations = RecommendationEngine.generateRecommendations(anomalies, predictions);

    // 4. Calculate Mission Health Score
    const healthScore = MissionScore.calculateScore(history, digitalTwin, anomalies, predictions);

    return {
      anomalies,
      predictions,
      recommendations,
      healthScore,
    };
  }
}
