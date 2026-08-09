import { TelemetryHistoryPoint } from '@/types';
import { AIAnomaly } from '../Models/interfaces';
import { TrendAnalyzer } from '../Analysis/TrendAnalyzer';

export class AnomalyDetector {
  
  static detectAnomalies(history: TelemetryHistoryPoint[]): AIAnomaly[] {
    const anomalies: AIAnomaly[] = [];
    if (history.length < 5) return anomalies;

    const latest = history[history.length - 1]!;
    
    // 1. Rapid Battery Discharge
    const batTrend = TrendAnalyzer.analyzeTrend(history, 'battery', 60);
    // If discharging faster than 1% per minute or battery below 50%
    if (batTrend.slopePerSecond < -(1 / 60) || latest.battery < 50) {
      anomalies.push({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        severity: latest.battery < 40 ? 'CRITICAL' : 'WARNING',
        metric: 'battery',
        confidence: 0.92,
        probableCause: 'Payload power draw anomaly or solar array eclipse.',
        recommendedAction: 'Reduce payload consumption and check orbital eclipse schedule.',
        description: `Battery capacity threshold alert: ${latest.battery.toFixed(1)}% SOC (${Math.abs(batTrend.slopePerSecond * 60).toFixed(1)}%/min discharge).`
      });
    }

    // 2. Sudden Signal Drop
    const sigDelta = TrendAnalyzer.calculateDelta(history, 'signal_strength', 30);
    if ((sigDelta < -15 && latest.signal_strength < 50) || latest.signal_strength < 65) {
      anomalies.push({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        severity: latest.signal_strength < 55 ? 'CRITICAL' : 'WARNING',
        metric: 'signal_strength',
        confidence: 0.88,
        probableCause: 'Atmospheric interference or ground station tracking alignment drift.',
        recommendedAction: 'Prepare for potential telemetry dropout. Verify ground station lock.',
        description: `Signal strength degraded at ${latest.signal_strength.toFixed(0)} dBm (Δ ${sigDelta.toFixed(0)} dBm).`
      });
    }

    // 3. Thermal Spike
    const tempTrend = TrendAnalyzer.analyzeTrend(history, 'temperature', 60);
    if (tempTrend.slopePerSecond > (2 / 60) || latest.temperature > 32) {
      anomalies.push({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        severity: latest.temperature > 38 ? 'CRITICAL' : 'WARNING',
        metric: 'temperature',
        confidence: 0.95,
        probableCause: 'Thermal management subsystem radiator saturation or solar heating.',
        recommendedAction: 'Activate backup cooling loop and orient radiator away from sun vector.',
        description: `Thermal margin threshold exceeded: ${latest.temperature.toFixed(1)}°C (+${(tempTrend.slopePerSecond * 60).toFixed(1)}°C/min).`
      });
    }

    // 4. ADCS Gyro & Reaction Wheel Drift
    const speedDelta = TrendAnalyzer.calculateDelta(history, 'speed', 30);
    const latestSpeed = latest.speed || 7.66;
    if (Math.abs(latestSpeed - 7.66) > 0.35 || Math.abs(speedDelta) > 0.25) {
      anomalies.push({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        severity: Math.abs(latestSpeed - 7.66) > 0.6 ? 'CRITICAL' : 'WARNING',
        metric: 'adcs',
        confidence: 0.91,
        probableCause: 'ADCS momentum saturation or reaction wheel speed drift.',
        recommendedAction: 'Execute magnetic torquer momentum dump and align star tracker.',
        description: `ADCS orbital speed deviation detected: ${latestSpeed.toFixed(2)} km/s (Δ ${speedDelta > 0 ? '+' : ''}${speedDelta.toFixed(2)} km/s).`
      });
    }

    return anomalies;
  }
}
