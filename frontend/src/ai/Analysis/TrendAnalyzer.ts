import { TelemetryHistoryPoint } from '@/types';

export interface TrendResult {
  slopePerSecond: number;
  variance: number;
  isStable: boolean;
}

export class TrendAnalyzer {
  /**
   * Calculates linear regression (slope) for a specific metric over the given history.
   * Slope is calculated per second.
   */
  static analyzeTrend(
    history: TelemetryHistoryPoint[],
    metricKey: keyof TelemetryHistoryPoint,
    lookbackSeconds: number = 60
  ): TrendResult {
    if (history.length < 2) {
      return { slopePerSecond: 0, variance: 0, isStable: true };
    }

    const now = new Date(history[history.length - 1]!.timestamp).getTime();
    const cutoff = now - lookbackSeconds * 1000;

    const recent = history.filter((p) => new Date(p.timestamp).getTime() >= cutoff);
    if (recent.length < 2) {
      return { slopePerSecond: 0, variance: 0, isStable: true };
    }

    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;
    const n = recent.length;

    // We'll normalize X to seconds from the first point in the window
    const startX = new Date(recent[0]!.timestamp).getTime();

    recent.forEach((p) => {
      const x = (new Date(p.timestamp).getTime() - startX) / 1000; // in seconds
      const y = Number(p[metricKey]);
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    });

    const denominator = n * sumX2 - sumX * sumX;
    if (denominator === 0) {
      return { slopePerSecond: 0, variance: 0, isStable: true };
    }

    const slope = (n * sumXY - sumX * sumY) / denominator;

    // Calculate variance (MSE)
    const intercept = (sumY - slope * sumX) / n;
    let sumSquaredError = 0;
    recent.forEach((p) => {
      const x = (new Date(p.timestamp).getTime() - startX) / 1000;
      const y = Number(p[metricKey]);
      const expectedY = slope * x + intercept;
      sumSquaredError += Math.pow(y - expectedY, 2);
    });
    
    const variance = sumSquaredError / n;

    // Define stability based on variance (heuristic)
    const isStable = variance < 5.0; // highly context dependent, keeping generic for now

    return {
      slopePerSecond: slope,
      variance,
      isStable,
    };
  }

  /**
   * Calculates raw delta between the newest and oldest point in a window
   */
  static calculateDelta(
    history: TelemetryHistoryPoint[],
    metricKey: keyof TelemetryHistoryPoint,
    lookbackSeconds: number = 60
  ): number {
    if (history.length < 2) return 0;
    const now = new Date(history[history.length - 1]!.timestamp).getTime();
    const cutoff = now - lookbackSeconds * 1000;
    
    const recent = history.filter((p) => new Date(p.timestamp).getTime() >= cutoff);
    if (recent.length < 2) return 0;

    const first = Number(recent[0]![metricKey]);
    const last = Number(recent[recent.length - 1]![metricKey]);
    
    return last - first;
  }
}
