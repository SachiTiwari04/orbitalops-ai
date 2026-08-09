// ============================================================================
// TelemetryPage — Orchestration Layer
// Composes all Telemetry workspace sections.
// This file is strictly a layout compositor — no business logic.
// ============================================================================

import React from 'react';
import { Activity } from 'lucide-react';
import { WorkspaceShell, PageHeader, StatusBadge } from '@/components/ui';
import { useMission } from '@/contexts/MissionContext';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { useConnection } from '@/contexts/ConnectionContext';
import type { StatusType } from '@/components/ui/StatusBadge/types';

import MissionSnapshot from './components/MissionSnapshot';
import ActiveAlerts from './components/ActiveAlerts';
import TelemetryStream from './components/TelemetryStream';
import HistoricalTrends from './components/HistoricalTrends';
import SubsystemHealth from './components/SubsystemHealth';
import AIMissionPanel from './components/AIMissionPanel';
import MissionTimeline from './components/MissionTimeline';

import './TelemetryPage.css';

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

const TelemetryPage: React.FC = () => {
  const { mission, activeSatellite } = useMission();
  const { telemetry } = useTelemetry();
  const { connectionState } = useConnection();

  const subtitle = [
    activeSatellite?.name ?? 'No Satellite Selected',
    mission.id,
    telemetry
      ? `Last Packet: ${new Date(telemetry.timestamp).toLocaleTimeString('en-US', { hour12: false })}`
      : 'Awaiting telemetry...',
    formatMET(mission.startTime),
  ].join(' · ');

  return (
    <WorkspaceShell>
      <PageHeader
        title="Telemetry Operations Console"
        subtitle={subtitle}
        status={connectionToStatus(connectionState)}
        actions={
          <StatusBadge
            status={telemetry?.health_status === 'HEALTHY' ? 'ONLINE' : telemetry?.health_status === 'WARNING' ? 'WARNING' : telemetry ? 'CRITICAL' : 'CONNECTING'}
            label={telemetry?.health_status ?? 'INITIALIZING'}
            pulse
            size="lg"
          />
        }
      />

      {/* Section 1: Mission Snapshot — "Is my satellite healthy?" */}
      <MissionSnapshot />

      {/* Section 2: Active Alerts — "What requires attention?" */}
      <ActiveAlerts />

      {/* Section 3: Live Telemetry Stream + Packet Inspector */}
      <TelemetryStream />

      {/* Section 4: Historical Trends — "How has the mission behaved?" */}
      <HistoricalTrends />

      {/* Section 5: Subsystem Health — "Which subsystem needs attention?" */}
      <SubsystemHealth />

      {/* Section 6: AI Mission Intelligence — "What should I do next?" */}
      <AIMissionPanel />

      {/* Section 7: Mission Timeline — "What has happened recently?" */}
      <MissionTimeline />
    </WorkspaceShell>
  );
};

export default TelemetryPage;
