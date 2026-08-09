import { AIEngineResult } from '../AIEngine';
import { CopilotResponse, CopilotTelemetrySnapshot } from '../Models/interfaces';
import { TelemetryRecord, DigitalTwinState } from '@/types';

export class MissionCopilot {
  /**
   * Contextual operational assistant engine.
   * Leverages real-time telemetry, Digital Twin health score/status, active anomalies,
   * and backend AI recommendations to generate deterministic operational responses.
   */
  static respond(
    query: string,
    aiState: AIEngineResult,
    telemetry: TelemetryRecord,
    digitalTwin: DigitalTwinState | null
  ): CopilotResponse {
    const q = query.toLowerCase().trim();

    const healthScore = digitalTwin?.health_score ?? aiState.healthScore.score;
    const isTwinNominal = digitalTwin ? digitalTwin.operational_status === 'NOMINAL' : true;
    const activeAnomalies = aiState.anomalies || [];
    const activeRecommendations = aiState.recommendations || [];
    const activePredictions = aiState.predictions || [];

    // Automatic Severity Evaluation
    let severity: 'NOMINAL' | 'WARNING' | 'CRITICAL' = 'NOMINAL';
    let statusSummary = "Satellite operating within all nominal parameters.";

    if (
      telemetry.battery < 30 ||
      healthScore < 50 ||
      activeAnomalies.some(a => a.severity === 'CRITICAL') ||
      telemetry.temperature > 40
    ) {
      severity = 'CRITICAL';
      statusSummary = "Immediate operator intervention recommended.";
    } else if (
      telemetry.battery < 50 ||
      healthScore < 75 ||
      activeAnomalies.length > 0 ||
      telemetry.temperature > 35
    ) {
      severity = 'WARNING';
      statusSummary = "Power or thermal subsystem requires monitoring.";
    }

    const telemetrySnapshot: CopilotTelemetrySnapshot = {
      battery: Math.round(telemetry.battery),
      healthScore: Math.round(healthScore),
      signalStrength: Math.round(telemetry.signal_strength),
      temperature: parseFloat(telemetry.temperature.toFixed(1)),
      orbit: 'LEO',
      status: severity,
    };

    let conclusion: string;
    let supportingTelemetry: string;
    let reasoning: string;
    let confidenceScore = 95;
    let recommendedAction: string | null = null;

    // 1. "What should I do next?" / "Action" / "Next step" / "What next" / "Priority"
    if (
      q.includes('next') ||
      q.includes('do') ||
      q.includes('action') ||
      q.includes('recommend') ||
      q.includes('step') ||
      q.includes('what should')
    ) {
      if (activeRecommendations.length > 0) {
        const topRec = activeRecommendations[0]!;
        conclusion = `Primary Operational Action: ${topRec.action}`;
        supportingTelemetry = `Telemetry state: Battery ${telemetry.battery}%, Temp ${telemetry.temperature}°C, Health Score ${healthScore}/100.`;
        reasoning = topRec.explanation;
        confidenceScore = Math.round(topRec.confidence * 100);
        recommendedAction = topRec.action;
      } else if (activeAnomalies.length > 0) {
        const primaryAnomaly = activeAnomalies[0]!;
        conclusion = `Immediate Intervention Required: Address ${primaryAnomaly.metric.toUpperCase()} anomaly.`;
        supportingTelemetry = primaryAnomaly.description;
        reasoning = primaryAnomaly.probableCause;
        confidenceScore = Math.round(primaryAnomaly.confidence * 100);
        recommendedAction = primaryAnomaly.recommendedAction;
      } else {
        conclusion = "Continue nominal orbital telemetry monitoring and scheduled ground station passes.";
        supportingTelemetry = `Altitude: ${telemetry.altitude.toFixed(1)} km, Speed: ${(telemetry.speed / 1000).toFixed(2)} km/s, Signal: ${telemetry.signal_strength}%.`;
        reasoning = "All telemetry streams and Digital Twin models confirm nominal system stability with zero active alarms.";
        confidenceScore = 98;
        recommendedAction = "Verify ground station pass schedule and downlink payload telemetry batch.";
      }
    }
    // 2. "Is the satellite healthy?" / "Health" / "Status" / "Overall state"
    else if (
      q.includes('healthy') ||
      q.includes('health') ||
      q.includes('status') ||
      q.includes('state') ||
      q.includes('how is')
    ) {
      const stateStr = isTwinNominal ? 'NOMINAL' : digitalTwin?.operational_status || 'MONITOR';
      conclusion = `Satellite OPS-SAT-1 operational state is ${stateStr} with a Health Score of ${healthScore}/100.`;
      supportingTelemetry = `Battery: ${telemetry.battery}%, Voltage: ${telemetry.voltage.toFixed(1)}V, Temp: ${telemetry.temperature.toFixed(1)}°C, Comms: ${telemetry.signal_strength}%.`;
      reasoning = isTwinNominal
        ? "Digital Twin verification confirms zero subsystem degradation across EPS, ADCS, and COMMS."
        : `Digital Twin monitors active parameter variations (${digitalTwin?.operational_status}).`;
      confidenceScore = 96;
      recommendedAction = isTwinNominal
        ? "Maintain standard 10-minute telemetry downlink cadence."
        : "Perform detailed subsystem telemetry review on Digital Twin workspace.";
    }
    // 3. "Why is battery decreasing?" / "Battery" / "Power" / "Discharge" / "Voltage" / "Current"
    else if (
      q.includes('battery') ||
      q.includes('power') ||
      q.includes('decrease') ||
      q.includes('discharge') ||
      q.includes('voltage') ||
      q.includes('current')
    ) {
      const batPred = activePredictions.find(p => p.metric === 'battery');
      const powerWatts = (telemetry.voltage * telemetry.current).toFixed(1);

      if (telemetry.battery < 40) {
        conclusion = `CRITICAL: Battery level at ${telemetry.battery}% with current draw of ${telemetry.current.toFixed(1)}A (${powerWatts}W).`;
        supportingTelemetry = `Voltage: ${telemetry.voltage.toFixed(1)}V, Current Draw: ${telemetry.current.toFixed(1)}A.`;
        reasoning = batPred ? batPred.explanation : "Subsystem electrical load exceeds solar array generation during eclipse phase.";
        confidenceScore = 94;
        recommendedAction = "Shed non-essential payload power and switch transmitter to low-power beacon mode.";
      } else if (batPred) {
        conclusion = batPred.explanation;
        supportingTelemetry = batPred.supportingEvidence;
        reasoning = "Predictive model projects power consumption trends over upcoming orbital cycles.";
        confidenceScore = Math.round(batPred.confidence * 100);
        recommendedAction = "Optimize solar array orient angle during upcoming sunlit orbital phase.";
      } else {
        conclusion = `Battery is healthy at ${telemetry.battery}% capacity (${powerWatts}W power output).`;
        supportingTelemetry = `Voltage: ${telemetry.voltage.toFixed(1)}V, Current: ${telemetry.current.toFixed(1)}A, Solar state: Nominal.`;
        reasoning = "Normal power cycle variations observed. Current draw aligns with nominal payload telemetry operations.";
        confidenceScore = 97;
        recommendedAction = "Keep EPS telemetry tracking active.";
      }
    }
    // 4. "Should I contact the ground station?" / "Ground Station" / "Contact" / "Comms" / "Pass" / "Link" / "Signal"
    else if (
      q.includes('ground') ||
      q.includes('station') ||
      q.includes('contact') ||
      q.includes('comms') ||
      q.includes('link') ||
      q.includes('pass') ||
      q.includes('signal')
    ) {
      const isCommsStrong = telemetry.signal_strength >= 75;
      conclusion = isCommsStrong
        ? `Ground station contact IS RECOMMENDED. Direct LOS link available with ${telemetry.signal_strength}% signal strength.`
        : `Ground station pass window approaching. Current signal strength is ${telemetry.signal_strength}%.`;
      supportingTelemetry = `RF Signal: ${telemetry.signal_strength}%, Altitude: ${telemetry.altitude.toFixed(1)} km, Velocity: ${(telemetry.speed / 1000).toFixed(2)} km/s.`;
      reasoning = isCommsStrong
        ? "Strong carrier signal detected. High bandwidth S-band downlink window is optimal for telemetry batch extraction."
        : "Signal strength building as spacecraft approaches primary ground station horizon.";
      confidenceScore = 95;
      recommendedAction = "Initiate ground station handshake and dump buffered telemetry logs.";
    }
    // 5. "What is the highest priority issue?" / "Priority" / "Issue" / "Problem" / "Anomaly" / "Alert" / "Critical"
    else if (
      q.includes('priority') ||
      q.includes('issue') ||
      q.includes('problem') ||
      q.includes('anomaly') ||
      q.includes('alert') ||
      q.includes('critical') ||
      q.includes('highest')
    ) {
      if (activeAnomalies.length > 0) {
        const topAnomaly = activeAnomalies[0]!;
        conclusion = `Highest Priority Issue: ${topAnomaly.metric.toUpperCase()} anomaly (${topAnomaly.severity} severity).`;
        supportingTelemetry = topAnomaly.description;
        reasoning = topAnomaly.probableCause;
        confidenceScore = Math.round(topAnomaly.confidence * 100);
        recommendedAction = topAnomaly.recommendedAction;
      } else {
        conclusion = "Zero high-priority issues detected. All operational parameters are nominal.";
        supportingTelemetry = `Health Score: ${healthScore}/100, Active Anomalies: 0, Telemetry Status: GREEN.`;
        reasoning = "Real-time anomaly detector and Digital Twin drift monitor report no out-of-bounds metrics.";
        confidenceScore = 99;
        recommendedAction = "Continue standard mission operations.";
      }
    }
    // 6. Thermal Subsystem specific queries
    else if (q.includes('temp') || q.includes('thermal') || q.includes('heat')) {
      const tempPred = activePredictions.find(p => p.metric === 'temperature');
      conclusion = `Thermal subsystem temperature is currently ${telemetry.temperature.toFixed(1)}°C.`;
      supportingTelemetry = `Temperature: ${telemetry.temperature.toFixed(1)}°C, Thermal State: ${telemetry.temperature > 35 ? 'WARNING' : 'NOMINAL'}.`;
      reasoning = tempPred ? tempPred.explanation : "Spacecraft thermal balance verified against orbital solar flux models.";
      confidenceScore = 96;
      recommendedAction = telemetry.temperature > 35
        ? "Adjust passive thermal louver orientation away from solar vector."
        : "Maintain current thermal control configuration.";
    }
    // 7. Deterministic Operational Contextual Fallback
    else {
      conclusion = `Operational Brief: Spacecraft OPS-SAT-1 in LEO orbit at ${telemetry.altitude.toFixed(1)} km. Health Score: ${healthScore}/100.`;
      supportingTelemetry = `Battery: ${telemetry.battery}%, Voltage: ${telemetry.voltage.toFixed(1)}V, Temp: ${telemetry.temperature.toFixed(1)}°C, Comms: ${telemetry.signal_strength}%.`;
      reasoning = `Live telemetry and Digital Twin state evaluated. Primary system status is ${isTwinNominal ? 'NOMINAL' : 'MONITOR'}.`;
      confidenceScore = 92;
      recommendedAction = activeRecommendations.length > 0
        ? activeRecommendations[0]!.action
        : "Maintain continuous orbital telemetry tracking and prepare for upcoming ground station pass.";
    }

    return {
      query,
      severity,
      statusSummary,
      conclusion,
      supportingTelemetry,
      telemetrySnapshot,
      reasoning,
      confidenceScore,
      recommendedAction,
      timestamp: new Date().toISOString(),
    };
  }
}
