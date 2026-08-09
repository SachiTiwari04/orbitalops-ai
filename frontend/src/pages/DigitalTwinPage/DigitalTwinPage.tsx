// ============================================================================
// Digital Twin Workspace — Layout Orchestration Layer
// Composes all 10 Digital Twin workspace operational sections.
// This file is strictly a layout compositor — no business logic.
// ============================================================================

import React, { useState, useCallback } from 'react';
import { WorkspaceShell, PageHeader, StatusBadge } from '@/components/ui';
import { useMission } from '@/contexts/MissionContext';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { useConnection } from '@/contexts/ConnectionContext';
import type { StatusType } from '@/components/ui/StatusBadge/types';

import MissionOverview from './components/MissionOverview';
import TwinVisualization from './components/TwinVisualization';
import TwinSummary from './components/TwinSummary';
import SubsystemHealth from './components/SubsystemHealth';
import PredictionTimeline from './components/PredictionTimeline';
import AIDiagnosis from './components/AIDiagnosis';
import RecommendedActions from './components/RecommendedActions';
import HistoricalEvolution from './components/HistoricalEvolution';
import SensorDetails from './components/SensorDetails';

import './DigitalTwinPage.css';

/**
 * Map connection state to StatusType for PageHeader.
 */
function connectionToStatus(state: string): StatusType {
  switch (state) {
    case 'Connected': return 'ONLINE';
    case 'Demo Mode': return 'DEMO MODE';
    case 'Reconnecting': return 'RECONNECTING';
    case 'Connecting': return 'CONNECTING';
    case 'Offline': return 'OFFLINE';
    default: return 'INFO';
  }
}

/**
 * Format mission elapsed time from start date.
 */
function formatMET(startTime: string): string {
  try {
    const start = new Date(startTime).getTime();
    const now = Date.now();
    const diff = Math.max(0, now - start);
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    return `MET ${String(days).padStart(3, '0')}:${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  } catch {
    return 'MET ---:--:--';
  }
}

const DigitalTwinPage: React.FC = () => {
  const { mission, activeSatellite } = useMission();
  const { telemetry, digitalTwin } = useTelemetry();
  const { connectionState } = useConnection();

  // Page-local state for selected subsystem highlighting in 3D visualization
  const [selectedSubsystem, setSelectedSubsystem] = useState<{ key: string; label: string } | null>(null);

  const handleSelectSubsystem = useCallback((key: string, label: string) => {
    setSelectedSubsystem((prev) => (prev?.key === key ? null : { key, label }));
  }, []);

  const subtitle = [
    activeSatellite?.name ?? 'OPS-SAT-1',
    mission.id,
    digitalTwin
      ? `Health: ${digitalTwin.health_score.toFixed(0)}%`
      : 'Computing twin...',
    telemetry
      ? `Telemetry: ${new Date(telemetry.timestamp).toLocaleTimeString('en-US', { hour12: false })}`
      : 'Awaiting link...',
    formatMET(mission.startTime),
  ].join(' · ');

  const twinStatus: StatusType = digitalTwin
    ? digitalTwin.operational_status === 'NOMINAL'
      ? 'ONLINE'
      : digitalTwin.operational_status === 'DRIFTING'
      ? 'WARNING'
      : 'CRITICAL'
    : 'CONNECTING';

  return (
    <WorkspaceShell>
      {/* Section 1: Mission Header */}
      <PageHeader
        title="Digital Twin Subsystem Workspace"
        subtitle={subtitle}
        status={connectionToStatus(connectionState)}
        actions={
          <StatusBadge
            status={twinStatus}
            label={`TWIN: ${digitalTwin?.operational_status ?? 'INITIALIZING'}`}
            pulse
            size="lg"
          />
        }
      />

      {/* Section 2: Mission Overview KPI Cards (Actual vs Predicted) */}
      <MissionOverview />

      {/* Section 3: Digital Twin 3D Spatial Visualization */}
      <TwinVisualization
        selectedSubsystemKey={selectedSubsystem?.key ?? null}
        selectedSubsystemLabel={selectedSubsystem?.label ?? null}
      />

      {/* Section 4: Spacecraft State Summary */}
      <TwinSummary />

      {/* Section 5: Interactive Subsystem Health Cards */}
      <SubsystemHealth
        selectedSubsystemKey={selectedSubsystem?.key ?? null}
        onSelectSubsystem={handleSelectSubsystem}
      />

      {/* Section 6: Prediction Timeline & Confidence Envelope */}
      <PredictionTimeline />

      {/* Section 7: AI Anomaly Intelligence & Root Cause Analysis */}
      <AIDiagnosis />

      {/* Section 8: Operator Action Plan & SOP Checklists */}
      <RecommendedActions />

      {/* Section 9: Categorized Mission Timeline */}
      <HistoricalEvolution />

      {/* Section 10: Live Sensor Telemetry Matrix */}
      <SensorDetails />
    </WorkspaceShell>
  );
};

export default React.memo(DigitalTwinPage);
