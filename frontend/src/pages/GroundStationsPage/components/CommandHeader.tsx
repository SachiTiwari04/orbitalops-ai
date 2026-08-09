import React from 'react';
import { PageHeader, StatusBadge } from '@/components/ui';
import { useConnection } from '@/contexts/ConnectionContext';
import type { StatusType } from '@/components/ui/StatusBadge/types';

interface CommandHeaderProps {
  totalStations: number;
  onlineStations: number;
}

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

const CommandHeader: React.FC<CommandHeaderProps> = ({ totalStations, onlineStations }) => {
  const { connectionState } = useConnection();
  const nowStr = new Date().toLocaleTimeString('en-US', { hour12: false });

  const subtitle = [
    `Tracking Network: ${totalStations} Stations`,
    `Online: ${onlineStations}`,
    `Active Links: ${Math.max(1, onlineStations)}`,
    `Last Sync: ${nowStr}`,
  ].join(' · ');

  return (
    <PageHeader
      title="Ground Station Operations Center"
      subtitle={subtitle}
      status={connectionToStatus(connectionState)}
      actions={
        <StatusBadge
          status={connectionToStatus(connectionState)}
          label={connectionState === 'Connected' ? 'NETWORK SYNCED' : connectionState}
          pulse
          size="lg"
        />
      }
    />
  );
};

export default React.memo(CommandHeader);
