import React from 'react';
import { PageHeader, StatusBadge } from '@/components/ui';
import { useConnection } from '@/contexts/ConnectionContext';
import type { StatusType } from '@/components/ui/StatusBadge/types';

interface ConfigHeaderProps {
  lastUpdatedISO: string;
  activeProfileName: string;
  onSelectPresetProfile: (profileId: string) => void;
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

const ConfigHeader: React.FC<ConfigHeaderProps> = ({
  lastUpdatedISO,
  activeProfileName,
  onSelectPresetProfile,
}) => {
  const { connectionState } = useConnection();
  const dateStr = new Date(lastUpdatedISO).toLocaleTimeString('en-US', { hour12: false });

  const subtitle = [
    `Profile: ${activeProfileName}`,
    `Schema: v1.0.0`,
    `Last Persisted: ${dateStr}`,
    `Connection: ${connectionState}`,
  ].join(' · ');

  return (
    <div>
      <PageHeader
        title="Operations Configuration Center"
        subtitle={subtitle}
        status={connectionToStatus(connectionState)}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <select
              className="gs-select"
              value={activeProfileName}
              onChange={(e) => onSelectPresetProfile(e.target.value)}
              aria-label="Select configuration profile"
            >
              <option value="Mission Control Default">Preset: Mission Control Default</option>
              <option value="High-Density Telemetry">Preset: High-Density Telemetry</option>
              <option value="Low-Bandwidth Mode">Preset: Low-Bandwidth Mode</option>
              <option value="Simulation Sandbox">Preset: Simulation Sandbox</option>
            </select>

            <StatusBadge
              status="ONLINE"
              label="OPERATIONAL PROFILE: NOMINAL"
              pulse
              size="lg"
            />
          </div>
        }
      />
    </div>
  );
};

export default React.memo(ConfigHeader);
