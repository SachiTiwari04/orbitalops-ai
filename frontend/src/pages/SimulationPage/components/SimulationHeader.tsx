import React from 'react';
import { PageHeader, StatusBadge } from '@/components/ui';
import { useMission } from '@/contexts/MissionContext';
import { useConnection } from '@/contexts/ConnectionContext';
import { PRESET_SCENARIOS } from '../constants';
import type { SimulationPresetKey } from '../types';
import type { StatusType } from '@/components/ui/StatusBadge/types';

interface SimulationHeaderProps {
  selectedPreset: SimulationPresetKey | 'CUSTOM';
  onSelectPreset: (presetKey: SimulationPresetKey | 'CUSTOM') => void;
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

const SimulationHeader: React.FC<SimulationHeaderProps> = ({
  selectedPreset,
  onSelectPreset,
}) => {
  const { activeSatellite, mission } = useMission();
  const { connectionState } = useConnection();
  const nowStr = new Date().toLocaleTimeString('en-US', { hour12: false });

  const subtitle = [
    `Satellite Focus: ${activeSatellite?.name ?? 'OPS-SAT-1'}`,
    `Mission: ${mission.id}`,
    `Sim Mode: ${selectedPreset}`,
    `Sync: ${nowStr}`,
  ].join(' · ');

  return (
    <div>
      <PageHeader
        title="Mission Simulation & What-If Analysis Center"
        subtitle={subtitle}
        status={connectionToStatus(connectionState)}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            {/* Scenario Preset Selector */}
            <select
              className="gs-select"
              value={selectedPreset}
              onChange={(e) => onSelectPreset(e.target.value as SimulationPresetKey | 'CUSTOM')}
              aria-label="Select simulation preset scenario"
            >
              <option value="CUSTOM">Custom Scenario Parameters</option>
              {PRESET_SCENARIOS.map((p) => (
                <option key={p.key} value={p.key}>
                  Preset: {p.label}
                </option>
              ))}
            </select>

            <StatusBadge
              status="ONLINE"
              label="SIMULATION ENGINE: READY"
              pulse
              size="lg"
            />
          </div>
        }
      />
    </div>
  );
};

export default React.memo(SimulationHeader);
