import React from 'react';
import { PageHeader, StatusBadge } from '@/components/ui';
import { useMission } from '@/contexts/MissionContext';
import { useConnection } from '@/contexts/ConnectionContext';
import { TIME_RANGE_PRESETS } from '../constants';
import type { TimeRangePreset } from '../types';
import type { StatusType } from '@/components/ui/StatusBadge/types';

interface AnalyticsHeaderProps {
  timeRange: TimeRangePreset;
  onTimeRangeChange: (preset: TimeRangePreset) => void;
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

const AnalyticsHeader: React.FC<AnalyticsHeaderProps> = ({
  timeRange,
  onTimeRangeChange,
}) => {
  const { activeSatellite, mission } = useMission();
  const { connectionState } = useConnection();
  const nowStr = new Date().toLocaleTimeString('en-US', { hour12: false });

  const subtitle = [
    `Satellite Focus: ${activeSatellite?.name ?? 'OPS-SAT-1'}`,
    `Fleet Scope: 8 Spacecraft`,
    `Ground Network: 5 Active Stations`,
    `Time Horizon: ${timeRange}`,
    `Sync: ${nowStr}`,
  ].join(' · ');

  return (
    <div>
      <PageHeader
        title="Mission Intelligence & Analytics Command Center"
        subtitle={subtitle}
        status={connectionToStatus(connectionState)}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            {/* Time Range Selector */}
            <div className="an-time-selector">
              {TIME_RANGE_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  className={`an-time-btn ${timeRange === preset.value ? 'active' : ''}`}
                  onClick={() => onTimeRangeChange(preset.value)}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <StatusBadge
              status={connectionToStatus(connectionState)}
              label="ANALYTICS ENGINE: ACTIVE"
              pulse
              size="lg"
            />
          </div>
        }
      />
    </div>
  );
};

export default React.memo(AnalyticsHeader);
