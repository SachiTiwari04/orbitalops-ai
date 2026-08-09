import { AIAnomaly, AIPrediction, AIRecommendation } from '../Models/interfaces';

export class RecommendationEngine {
  static generateRecommendations(
    anomalies: AIAnomaly[],
    predictions: AIPrediction[]
  ): AIRecommendation[] {
    const recommendations: AIRecommendation[] = [];

    // Map anomalies to recommendations
    anomalies.forEach(anomaly => {
      recommendations.push({
        id: `rec-a-${anomaly.id}`,
        timestamp: new Date().toISOString(),
        severity: anomaly.severity,
        action: anomaly.recommendedAction,
        explanation: `Addressed anomaly: ${anomaly.description}`,
        confidence: anomaly.confidence
      });
    });

    // Map predictions to recommendations
    predictions.forEach(prediction => {
      let action = '';
      if (prediction.metric === 'battery') {
        action = 'Shed non-essential payload power loads immediately to extend battery lifetime.';
      } else if (prediction.metric === 'temperature') {
        action = 'Increase coolant flow rate and orient radiators out of solar vector.';
      } else {
        action = `Prepare mitigation for ${prediction.metric} deviation.`;
      }

      recommendations.push({
        id: `rec-p-${prediction.id}`,
        timestamp: new Date().toISOString(),
        severity: prediction.predictionHorizonSeconds < 3600 ? 'CRITICAL' : 'WARNING',
        action,
        explanation: `Mitigating forecast: ${prediction.explanation}`,
        confidence: prediction.confidence
      });
    });

    // Deduplicate or sort by severity/confidence if necessary
    recommendations.sort((a, b) => {
      const sevMap = { CRITICAL: 3, WARNING: 2, INFO: 1 };
      return (sevMap[b.severity] || 0) - (sevMap[a.severity] || 0) || b.confidence - a.confidence;
    });

    return recommendations.slice(0, 5); // Keep top 5 actionable
  }
}
