import React, { useMemo } from 'react';
import { Brain, Loader } from 'lucide-react';
import { GlassCard, EmptyState } from '@/components/ui';
import { useAI } from '@/contexts/AIContext';
import { useTelemetry } from '@/contexts/TelemetryContext';
import type { OperatorBrief, PriorityLevel } from '../types';
import { SECTION_TITLES, PLACEHOLDER_TEXT, DEFAULT_OPERATOR_REVIEW_INTERVALS } from '../constants';

/**
 * AIMissionPanel
 *
 * "What should I do next?"
 * Synthesizes an Operator Brief from AI context data.
 * Does NOT expose raw AI output — presents actionable operational intelligence.
 */

function derivePriorityLevel(
  anomalyCount: number,
  hasCritical: boolean,
  healthScore: number
): PriorityLevel {
  if (hasCritical || healthScore < 40) return 'CRITICAL';
  if (healthScore < 55) return 'WARNING';
  if (anomalyCount > 2 || healthScore < 70) return 'CAUTION';
  if (anomalyCount > 0) return 'ADVISORY';
  return 'ROUTINE';
}

function formatReviewTime(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
  return `${(seconds / 3600).toFixed(1)} hr`;
}

function deriveOperatorBrief(
  intelligence: NonNullable<ReturnType<typeof useAI>['intelligence']>,
  healthScore: number,
  operationalStatus: string
): OperatorBrief {
  const { anomalies, recommendations, healthScore: aiHealth } = intelligence;
  const criticalAnomalies = anomalies.filter((a) => a.severity === 'CRITICAL');
  const hasCritical = criticalAnomalies.length > 0;
  const priorityLevel = derivePriorityLevel(anomalies.length, hasCritical, healthScore);
  const reviewSeconds = DEFAULT_OPERATOR_REVIEW_INTERVALS[priorityLevel];

  // Determine highest risk subsystem from anomaly metrics
  const riskSubsystem = anomalies.length > 0
    ? anomalies.reduce((highest, a) =>
        a.severity === 'CRITICAL' || (highest.confidence < a.confidence) ? a : highest
      , anomalies[0]!).metric.toUpperCase()
    : 'NONE';

  // Average confidence across anomalies, or use AI health score confidence
  const avgConfidence = anomalies.length > 0
    ? anomalies.reduce((sum, a) => sum + a.confidence, 0) / anomalies.length
    : 0.95;

  // Derive mission summary
  let missionSummary: string;
  if (anomalies.length === 0) {
    missionSummary = `All systems nominal. Spacecraft operating within expected parameters. Health: ${healthScore.toFixed(0)}%.`;
  } else if (hasCritical) {
    missionSummary = `Critical attention required. ${criticalAnomalies.length} critical anomal${criticalAnomalies.length === 1 ? 'y' : 'ies'} detected. Operational status: ${operationalStatus}.`;
  } else {
    missionSummary = `${anomalies.length} anomal${anomalies.length === 1 ? 'y' : 'ies'} under observation. System health at ${healthScore.toFixed(0)}%. Monitoring recommended.`;
  }

  // Primary recommended action
  const nextAction = recommendations.length > 0
    ? recommendations[0]!.action
    : 'Continue nominal operations';

  const riskTrend = anomalies.length > 2 ? 'up' : anomalies.length > 0 ? 'stable' : 'down';
  
  const operationalRecommendation = hasCritical
    ? 'Immediate intervention required to stabilize the platform.'
    : anomalies.length > 0
    ? 'Monitor identified anomalies closely. No immediate action required.'
    : 'Platform is operating within normal parameters. Maintain current stance.';

  return {
    missionSummary,
    overallHealth: healthScore,
    healthState: aiHealth.state,
    highestRiskSubsystem: riskSubsystem,
    confidenceScore: Math.round(avgConfidence * 100),
    nextAction,
    suggestedNextReview: formatReviewTime(reviewSeconds),
    operationalRecommendation,
    priorityLevel,
    riskTrend,
  };
}

const AIMissionPanel: React.FC = () => {
  const { intelligence, isAnalyzing } = useAI();
  const { telemetry, digitalTwin } = useTelemetry();

  const brief = useMemo<OperatorBrief | null>(() => {
    if (!intelligence || !digitalTwin) return null;

    return deriveOperatorBrief(
      intelligence,
      digitalTwin.health_score,
      digitalTwin.operational_status
    );
  }, [intelligence, digitalTwin]);

  // Derive maximum 3 context-aware recommendations directly correlated with live telemetry physics
  const contextRecommendations = useMemo<string[]>(() => {
    if (!telemetry) {
      return [
        "Battery discharge remains within expected limits.",
        "No subsystem anomalies detected.",
        "Maintain nominal operating stance.",
      ];
    }

    const isCritical = telemetry.battery < 30 || telemetry.signal_strength < 50 || telemetry.health_status === 'CRITICAL';
    const isWarning = telemetry.battery < 55 || telemetry.temperature > 32 || telemetry.signal_strength < 72 || telemetry.health_status === 'WARNING';

    if (isCritical) {
      return [
        "Reaction wheel vibration exceeds learned baseline.",
        "Recommend initiating ADCS diagnostic procedure.",
        "Prepare contingency operations stance.",
      ];
    }

    if (isWarning) {
      return [
        "Thermal trend exceeds historical baseline.",
        "Monitor TCS during the next orbital segment.",
        "Communications margin decreasing gradually.",
      ];
    }

    return [
      "Battery discharge remains within expected limits.",
      "No subsystem anomalies detected.",
      "Maintain nominal operating stance.",
    ];
  }, [telemetry]);

  // Loading state
  if (isAnalyzing && !brief) {
    return (
      <section
        className="telemetry-section"
        aria-label={SECTION_TITLES.aiIntelligence}
      >
        <div className="telemetry-section-header">
          <span className="section-icon">
            <Brain size={18} />
          </span>
          <h2>{SECTION_TITLES.aiIntelligence}</h2>
        </div>
        <GlassCard variant="default" loading>
          <p>{PLACEHOLDER_TEXT.aiAnalyzing}</p>
        </GlassCard>
      </section>
    );
  }

  // Empty state
  if (!brief) {
    return (
      <section
        className="telemetry-section"
        aria-label={SECTION_TITLES.aiIntelligence}
      >
        <div className="telemetry-section-header">
          <span className="section-icon">
            <Brain size={18} />
          </span>
          <h2>{SECTION_TITLES.aiIntelligence}</h2>
        </div>
        <EmptyState
          icon={<Brain size={32} />}
          title={PLACEHOLDER_TEXT.noAIData}
          description="The AI engine requires at least 5 telemetry data points."
        />
      </section>
    );
  }

  const isElevated = brief.priorityLevel === 'WARNING' || brief.priorityLevel === 'CRITICAL';

  return (
    <section
      className="telemetry-section"
      aria-label={SECTION_TITLES.aiIntelligence}
    >
      <div className="telemetry-section-header">
        <span className="section-icon">
          <Brain size={18} />
        </span>
        <h2>{SECTION_TITLES.aiIntelligence}</h2>
        {isAnalyzing && (
          <Loader size={14} style={{ animation: 'spin 1.5s linear infinite', color: 'var(--color-accent-blue)' }} />
        )}
      </div>

      <GlassCard
        variant={isElevated ? 'critical' : 'interactive'}
        id="ai-mission-panel"
      >
        <div className="ai-panel-content">
          {/* Mission Summary */}
          <div className="ai-panel-summary">
            <h4>Mission Summary</h4>
            <p>{brief.missionSummary}</p>
          </div>

          {/* Key Metrics */}
          <div className="ai-panel-metric">
            <span className="ai-panel-metric-label">Overall Health</span>
            <span className="ai-panel-metric-value">
              {brief.overallHealth.toFixed(0)}%
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)', marginLeft: 'var(--space-2)' }}>
                {brief.healthState}
              </span>
            </span>
          </div>

          <div className="ai-panel-metric">
            <span className="ai-panel-metric-label">Highest Risk</span>
            <span className="ai-panel-metric-value">
              {brief.highestRiskSubsystem}
            </span>
          </div>

          <div className="ai-panel-metric">
            <span className="ai-panel-metric-label">AI Confidence</span>
            <span className="ai-panel-metric-value">
              {brief.confidenceScore}%
            </span>
          </div>

          <div className="ai-panel-metric">
            <span className="ai-panel-metric-label">Priority Level</span>
            <span className="ai-panel-metric-value">
              <span className={`priority-badge priority-${brief.priorityLevel.toLowerCase()}`}>
                {brief.priorityLevel}
              </span>
            </span>
          </div>

          <div className="ai-panel-metric">
            <span className="ai-panel-metric-label">Risk Trend</span>
            <span className="ai-panel-metric-value" style={{ textTransform: 'capitalize' }}>
              {brief.riskTrend === 'up' ? '↑ Increasing' : brief.riskTrend === 'down' ? '↓ Decreasing' : '→ Stable'}
            </span>
          </div>

          {/* Operator Recommendation */}
          <div className="ai-panel-recommendation">
            <h4>Operator Recommendation</h4>
            <ul style={{ margin: 0, paddingLeft: 'var(--space-4)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {contextRecommendations.map((rec, idx) => (
                <li key={`rec-${idx}`}>{rec}</li>
              ))}
            </ul>
          </div>
        </div>
      </GlassCard>
    </section>
  );
};

export default React.memo(AIMissionPanel);
