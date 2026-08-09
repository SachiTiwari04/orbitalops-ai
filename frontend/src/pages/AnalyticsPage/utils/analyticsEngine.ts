import type { TelemetryHistoryPoint, TelemetryRecord } from '@/types';
import type { Satellite } from '@/types';

/**
 * Calculates Pearson Correlation Coefficient (r) between two numeric arrays.
 * Returns a value between -1.0 and +1.0.
 */
export function calculatePearsonCorrelation(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 2) return 0;

  const meanX = x.reduce((a, b) => a + b, 0) / n;
  const meanY = y.reduce((a, b) => a + b, 0) / n;

  let num = 0;
  let denX = 0;
  let denY = 0;

  for (let i = 0; i < n; i++) {
    const dx = (x[i] ?? 0) - meanX;
    const dy = (y[i] ?? 0) - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }

  const den = Math.sqrt(denX * denY);
  if (den === 0) return 0;
  const r = num / den;
  return parseFloat(Math.max(-1, Math.min(1, r)).toFixed(2));
}

/**
 * Calculates Linear Regression slope and R² confidence score across a series of values.
 */
export function calculateLinearSlope(y: number[]): { slope: number; r2: number } {
  const n = y.length;
  if (n < 2) return { slope: 0, r2: 0 };

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;
  let sumYY = 0;

  for (let i = 0; i < n; i++) {
    const val = y[i] ?? 0;
    sumX += i;
    sumY += val;
    sumXY += i * val;
    sumXX += i * i;
    sumYY += val * val;
  }

  const denominator = n * sumXX - sumX * sumX;
  if (denominator === 0) return { slope: 0, r2: 0 };

  const slope = (n * sumXY - sumX * sumY) / denominator;
  const rNum = n * sumXY - sumX * sumY;
  const rDen = Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY));
  const r2 = rDen === 0 ? 0 : Math.pow(rNum / rDen, 2);

  return {
    slope: parseFloat((slope * 10).toFixed(2)), // Normalized to 24h change
    r2: parseFloat(r2.toFixed(2)),
  };
}

export interface SubsystemAnalyticsItem {
  key: string;
  name: string;
  health: number;
  wearIndexPercent: number;
  rulHours: number;
  slopePer24h: number;
  status: 'ONLINE' | 'WARNING' | 'CRITICAL';
}

/**
 * Calculates 9 Subsystem health scores, wear index, RUL hours, and 24h slope
 * derived from live telemetry parameters, history buffer trends, and active AI anomalies.
 */
export function calculateSubsystemMetrics(
  telemetry: TelemetryRecord | null,
  history: TelemetryHistoryPoint[],
  anomalies: Array<{ metric: string; severity: string }> = []
): SubsystemAnalyticsItem[] {
  const bat = telemetry?.battery ?? 88;
  const temp = telemetry?.temperature ?? 22;
  const sig = telemetry?.signal_strength ?? 90;
  const volt = telemetry?.voltage ?? 28.2;
  const alt = telemetry?.altitude ?? 415;
  const speed = telemetry?.speed ?? 7.66;

  // Extract history series for slope calculation
  const batSeries = history.map((h) => h.battery);
  const tempSeries = history.map((h) => h.temperature);
  const sigSeries = history.map((h) => h.signal_strength);
  const altSeries = history.map((h) => h.altitude);
  const speedSeries = history.map((h) => h.speed);

  const batSlope = calculateLinearSlope(batSeries).slope;
  const tempSlope = calculateLinearSlope(tempSeries).slope;
  const sigSlope = calculateLinearSlope(sigSeries).slope;
  const altSlope = calculateLinearSlope(altSeries).slope;
  const speedSlope = calculateLinearSlope(speedSeries).slope;

  // Check active anomaly impacts
  const batAnom = anomalies.find((a) => a.metric === 'battery');
  const tempAnom = anomalies.find((a) => a.metric === 'temperature');
  const sigAnom = anomalies.find((a) => a.metric === 'signal_strength');
  const adcsAnom = anomalies.find((a) => a.metric === 'adcs');

  const definitions = [
    {
      name: 'Electrical Power (EPS)',
      health: Math.min(100, Math.max(10, (volt / 28.0) * 85 + (bat / 100) * 15 - (batAnom ? (batAnom.severity === 'CRITICAL' ? 25 : 12) : 0))),
      slope: batAnom ? (batAnom.severity === 'CRITICAL' ? -1.8 : -0.8) : (batSlope < 0 ? batSlope : -0.1),
    },
    {
      name: 'Battery Storage',
      health: Math.max(10, bat - (batAnom ? (batAnom.severity === 'CRITICAL' ? 25 : 12) : 0)),
      slope: batAnom ? (batAnom.severity === 'CRITICAL' ? -2.2 : -1.2) : batSlope,
    },
    {
      name: 'Thermal Control (TCS)',
      health: Math.max(10, Math.min(100, 100 - Math.abs(temp - 22) * 3.5 - (tempAnom ? (tempAnom.severity === 'CRITICAL' ? 30 : 15) : 0))),
      slope: tempAnom ? -2.2 : (tempSlope > 0 ? -tempSlope : -0.2),
    },
    {
      name: 'Communications (COMMS)',
      health: Math.max(10, Math.min(100, sig - (sigAnom ? (sigAnom.severity === 'CRITICAL' ? 25 : 12) : 0))),
      slope: sigAnom ? -1.4 : (sigSlope < 0 ? sigSlope : -0.1),
    },
    {
      name: 'Optical Payload',
      health: Math.max(10, Math.min(100, (bat > 50 ? 92 : 70) + (sig > 80 ? 5 : 0))),
      slope: -0.3,
    },
    {
      name: 'Guidance & Nav (GNC)',
      health: Math.max(10, Math.min(100, alt >= 380 && alt <= 430 ? 96 : 74)),
      slope: altSlope < 0 ? altSlope : -0.1,
    },
    {
      name: 'Attitude Control (ADCS)',
      health: Math.max(10, Math.min(100, 100 - Math.abs(speed - 7.66) * 30 - (adcsAnom ? (adcsAnom.severity === 'CRITICAL' ? 28 : 15) : 0))),
      slope: adcsAnom ? (adcsAnom.severity === 'CRITICAL' ? -1.8 : -0.9) : (Math.abs(speedSlope) > 0.1 ? -Math.abs(speedSlope) : -0.2),
    },
    {
      name: 'Propulsion Thrusters',
      health: Math.max(20, Math.min(100, 90 + altSlope * 10)),
      slope: altSlope < 0 ? altSlope * 2 : -0.1,
    },
    {
      name: 'Command & Data (CDH)',
      health: Math.max(20, Math.min(100, 94 + (volt >= 27.5 ? 4 : -10))),
      slope: -0.15,
    },
  ];

  return definitions.map((d, idx) => {
    const health = parseFloat(d.health.toFixed(1));
    const wearIndexPercent = parseFloat((100 - health * 0.9).toFixed(1));
    const RULRate = Math.max(0.1, Math.abs(d.slope));
    const rulHours = Math.round((health / RULRate) * 24);
    const status = health >= 80 ? 'ONLINE' : health >= 60 ? 'WARNING' : 'CRITICAL';

    return {
      key: `sub-${idx}`,
      name: d.name,
      health,
      wearIndexPercent,
      rulHours,
      slopePer24h: parseFloat(d.slope.toFixed(2)),
      status,
    };
  });
}

/**
 * Calculates ground network throughput statistics from history samples.
 */
export function calculateNetworkStats(history: TelemetryHistoryPoint[]) {
  if (!history || history.length === 0) {
    return {
      totalVolumeTB: 4.8,
      rfReliabilityPercent: 99.4,
      peakThroughputMbps: 148,
    };
  }

  const reliableCount = history.filter((h) => h.signal_strength >= 70).length;
  const rfReliabilityPercent = parseFloat(((reliableCount / history.length) * 100).toFixed(1));

  const peakMbps = Math.max(...history.map((h) => Math.round(h.signal_strength * 1.45)));
  
  // Accumulated volume: sum of throughput across history buffer + baseline
  const sumMbps = history.reduce((acc, h) => acc + h.signal_strength * 1.4, 0);
  const totalVolumeTB = parseFloat((4.2 + (sumMbps / 800000)).toFixed(1));

  return {
    totalVolumeTB,
    rfReliabilityPercent,
    peakThroughputMbps: Math.max(120, peakMbps),
  };
}

/**
 * Calculates predictive fleet stability score across constellation satellites.
 */
export function calculateFleetStability(satellites: Satellite[]): number {
  if (!satellites || satellites.length === 0) return 96.2;
  const activeCount = satellites.filter((s) => s.status === 'ACTIVE').length;
  const stability = (activeCount / satellites.length) * 98.5;
  return parseFloat(stability.toFixed(1));
}
