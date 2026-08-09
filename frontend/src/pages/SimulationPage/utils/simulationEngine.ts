import type { TelemetryHistoryPoint } from '@/types';
import type { ScenarioParameters, SimulatedTelemetryPoint, SimulationImpactAnalysis, RecoveryStep } from '../types';

export function runSimulationEngine(
  history: TelemetryHistoryPoint[],
  params: ScenarioParameters,
  appliedRecoverySteps: RecoveryStep[]
): {
  simulatedPoints: SimulatedTelemetryPoint[];
  impact: SimulationImpactAnalysis;
} {
  const now = Date.now();
  const totalMinutes = 24 * 60; // 24 hours simulation horizon
  const stepMinutes = 15; // 15-min interval steps (96 points total)
  const numSteps = Math.floor(totalMinutes / stepMinutes);

  // Recovery multipliers
  const totalPowerBoostW = appliedRecoverySteps.reduce((acc, step) => acc + (step.powerDeltaW > 0 ? step.powerDeltaW : 0), 0);
  const totalPowerShedW = appliedRecoverySteps.reduce((acc, step) => acc + (step.powerDeltaW < 0 ? Math.abs(step.powerDeltaW) : 0), 0);
  const totalThermalCoolingC = appliedRecoverySteps.reduce((acc, step) => acc + step.thermalDeltaC, 0);
  const recoveryBoostPct = appliedRecoverySteps.reduce((acc, step) => acc + step.recoveryProbabilityBoost, 0);

  // Calculate base parameters
  const solarFactor = params.solarEfficiencyPercent / 100;
  const adcsFactor = 1 - params.adcsTorqueLossPercent / 100;

  const simulatedPoints: SimulatedTelemetryPoint[] = [];

  let minBattery = 100;
  let maxTemp = 0;

  for (let i = 0; i <= numSteps; i++) {
    const minute = i * stepMinutes;
    const timeISO = new Date(now + minute * 60 * 1000).toISOString();

    // Baseline values from history ring buffer
    const basePoint = history[i % (history.length || 1)] ?? {
      timestamp: timeISO,
      battery: 88,
      voltage: 28.2,
      temperature: 21.0,
      signal_strength: 90,
      sun_exposure: 1,
    };

    // Orbit eclipse cycle (sinusoidal 90-min orbit)
    const isEclipse = Math.sin((minute / 90) * 2 * Math.PI) < 0;

    // Simulated Battery Calculation
    let simBat = basePoint.battery;
    if (isEclipse) {
      // Discharge in eclipse
      const dischargeRate = (1.5 + (1 - solarFactor) * 2.0) * (params.forceSafeMode ? 0.4 : 1.0);
      const recoveryMitigation = totalPowerShedW * 0.05;
      simBat = Math.max(15, basePoint.battery - (minute / 60) * Math.max(0.2, dischargeRate - recoveryMitigation));
    } else {
      // Charge in sunlight
      const chargeRate = 2.5 * solarFactor + totalPowerBoostW * 0.02;
      simBat = Math.min(100, Math.max(15, basePoint.battery + (minute / 60) * chargeRate - params.batteryDegradationOffset * 0.2));
    }

    if (params.forceSafeMode) {
      simBat = Math.max(45, simBat); // Safe Mode caps discharge
    }

    // Simulated Voltage
    const simVolt = parseFloat((basePoint.voltage * (simBat / 100) * 1.05).toFixed(2));

    // Simulated Temperature
    let simTemp = basePoint.temperature + params.thermalOffsetCelsius - totalThermalCoolingC;
    if (params.forceSafeMode) {
      simTemp -= 4.0; // Safe Mode reduces thermal load
    }
    simTemp = parseFloat(Math.max(5.0, simTemp).toFixed(1));

    // Simulated Signal
    let simSig = basePoint.signal_strength * (adcsFactor * 0.5 + 0.5);
    if (minute < params.commBlackoutDurationHours * 60) {
      simSig = 0; // Comm blackout active
    }
    simSig = parseFloat(Math.max(0, simSig).toFixed(1));

    // Simulated Health Score
    const batHealth = (simBat / 100) * 40;
    const tempHealth = Math.max(0, (50 - simTemp) / 50) * 30;
    const sigHealth = (simSig / 100) * 30;
    const healthScore = parseFloat(Math.min(100, Math.max(10, batHealth + tempHealth + sigHealth)).toFixed(1));

    if (simBat < minBattery) minBattery = simBat;
    if (simTemp > maxTemp) maxTemp = simTemp;

    simulatedPoints.push({
      timestamp: timeISO,
      minuteOffset: minute,
      actualBattery: basePoint.battery,
      simulatedBattery: parseFloat(simBat.toFixed(1)),
      actualVoltage: basePoint.voltage,
      simulatedVoltage: simVolt,
      actualTemperature: basePoint.temperature,
      simulatedTemperature: simTemp,
      actualSignal: basePoint.signal_strength,
      simulatedSignal: simSig,
      healthScore,
    });
  }

  // Calculate Impact Metrics
  const lastPoint = simulatedPoints[simulatedPoints.length - 1]!;
  const baselineHealthScore = 88.5;
  const simulatedHealthScore = lastPoint.healthScore;

  let survivabilityHorizonHours = 720;
  if (simulatedHealthScore < 40) survivabilityHorizonHours = 18;
  else if (simulatedHealthScore < 60) survivabilityHorizonHours = 72;
  else if (simulatedHealthScore < 80) survivabilityHorizonHours = 240;

  const downlinkDataLossGb = params.commBlackoutDurationHours * 4.2;
  const baseRecoveryProb = Math.max(10, 100 - (100 - params.solarEfficiencyPercent) * 0.5 - params.thermalOffsetCelsius * 2);
  const recoveryProbabilityPercent = Math.min(99, Math.round(baseRecoveryProb + recoveryBoostPct));

  let primaryFailureCascade = 'Nominal Orbital Operations';
  if (params.commBlackoutDurationHours > 6) {
    primaryFailureCascade = 'Extended Ground Telemetry Blackout & Autonomous Safe Mode Entry';
  } else if (params.solarEfficiencyPercent < 60) {
    primaryFailureCascade = 'Solar Array Degradation → Deep Eclipse Battery Depletion';
  } else if (params.thermalOffsetCelsius > 15) {
    primaryFailureCascade = 'Thermal Control Radiator Saturation → Payload Overheat Breach';
  } else if (params.adcsTorqueLossPercent > 50) {
    primaryFailureCascade = 'Reaction Wheel Torque Loss → Attitude Gyro Drift';
  }

  const secondaryHazards: string[] = [];
  if (params.solarEfficiencyPercent < 80) secondaryHazards.push('Bus Voltage Brownout Risk');
  if (params.thermalOffsetCelsius > 10) secondaryHazards.push('Transmitter Amplification Thermal Noise');
  if (params.commBlackoutDurationHours > 0) secondaryHazards.push('Command Buffer Overflow');
  if (params.adcsTorqueLossPercent > 30) secondaryHazards.push('Targeting Orientation Misalignment');

  const riskSeverity = simulatedHealthScore < 50 ? 'CRITICAL' : simulatedHealthScore < 75 ? 'WARNING' : 'ONLINE';

  return {
    simulatedPoints,
    impact: {
      baselineHealthScore,
      simulatedHealthScore,
      survivabilityHorizonHours,
      minBatterySocPercent: parseFloat(minBattery.toFixed(1)),
      maxThermalSpikeCelsius: maxTemp,
      downlinkDataLossGb: parseFloat(downlinkDataLossGb.toFixed(1)),
      recoveryProbabilityPercent,
      primaryFailureCascade,
      secondaryHazards,
      riskSeverity,
    },
  };
}
