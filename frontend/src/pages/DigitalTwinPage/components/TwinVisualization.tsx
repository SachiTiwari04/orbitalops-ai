import React from 'react';
import { Globe2 } from 'lucide-react';
import ErrorBoundary from '@/components/ErrorBoundary/ErrorBoundary';
import VisualizationPlaceholder from '@/components/VisualizationPlaceholder/VisualizationPlaceholder';
import { SpaceScene } from '@/visualization';
import { StatusBadge } from '@/components/ui';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { DT_SECTION_TITLES } from '../constants';
import type { StatusType } from '@/components/ui/StatusBadge/types';

interface TwinVisualizationProps {
  selectedSubsystemKey: string | null;
  selectedSubsystemLabel: string | null;
}

const TwinVisualization: React.FC<TwinVisualizationProps> = ({
  selectedSubsystemKey,
  selectedSubsystemLabel,
}) => {
  const { digitalTwin } = useTelemetry();

  const status: StatusType = digitalTwin
    ? digitalTwin.operational_status === 'NOMINAL'
      ? 'ONLINE'
      : digitalTwin.operational_status === 'DRIFTING'
      ? 'WARNING'
      : 'CRITICAL'
    : 'CONNECTING';

  return (
    <section className="dt-section" aria-label={DT_SECTION_TITLES.twinVisualization}>
      <div className="dt-section-header">
        <span className="section-icon">
          <Globe2 size={18} />
        </span>
        <h2>{DT_SECTION_TITLES.twinVisualization}</h2>
      </div>

      <div className="dt-viz-container">
        <ErrorBoundary fallback={<VisualizationPlaceholder />}>
          <SpaceScene scenePreset="digitalTwin" />
        </ErrorBoundary>

        {/* Spatial HUD Overlay */}
        <div className="dt-viz-hud">
          <div className="dt-viz-hud-info">
            <span className="dt-viz-hud-label">Subsystem Highlight</span>
            <span className="dt-viz-hud-title">
              {selectedSubsystemLabel ?? 'PRIMARY SPACECRAFT BUS'}
            </span>
          </div>
          <StatusBadge
            status={status}
            label={selectedSubsystemKey ? `ACTIVE: ${selectedSubsystemKey.toUpperCase()}` : (digitalTwin?.operational_status ?? 'INITIALIZING')}
            pulse
            size="md"
          />
        </div>
      </div>
    </section>
  );
};

export default React.memo(TwinVisualization);
