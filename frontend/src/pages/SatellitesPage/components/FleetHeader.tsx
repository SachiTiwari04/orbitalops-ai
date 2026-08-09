import React from 'react';
import { PageHeader, StatusBadge } from '@/components/ui';
import { useMission } from '@/contexts/MissionContext';
import { useConnection } from '@/contexts/ConnectionContext';
import type { StatusType } from '@/components/ui/StatusBadge/types';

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

const FleetHeader: React.FC = () => {
  const { satellites } = useMission();
  const { connectionState } = useConnection();

  const activeCount = satellites.filter((s) => s.status === 'ACTIVE').length;
  const nowStr = new Date().toLocaleTimeString('en-US', { hour12: false });

  const subtitle = [
    `Constellation Fleet: ${satellites.length} Satellites`,
    `Active: ${activeCount}`,
    `Last Sync: ${nowStr}`,
  ].join(' · ');

  return (
    <PageHeader
      title="Satellite Management & Fleet Operations Center"
      subtitle={subtitle}
      status={connectionToStatus(connectionState)}
      actions={
        <StatusBadge
          status={connectionToStatus(connectionState)}
          label={connectionState === 'Connected' ? 'FLEET SYNCED' : connectionState}
          pulse
          size="lg"
        />
      }
    />
  );
};

export default React.memo(FleetHeader);
