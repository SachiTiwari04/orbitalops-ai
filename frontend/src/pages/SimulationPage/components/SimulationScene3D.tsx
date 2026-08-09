import React from 'react';
import { PlaySquare } from 'lucide-react';
import ErrorBoundary from '@/components/ErrorBoundary/ErrorBoundary';
import VisualizationPlaceholder from '@/components/VisualizationPlaceholder/VisualizationPlaceholder';
import { SpaceScene } from '@/visualization';
import { StatusBadge } from '@/components/ui';
import type { SimulationImpactAnalysis, SimulationPresetKey } from '../types';
import { SIMULATION_SECTION_TITLES } from '../constants';

interface SimulationScene3DProps {
  presetKey: SimulationPresetKey | 'CUSTOM';
  impact: SimulationImpactAnalysis;
  currentMinute: number;
}

const SimulationScene3D: React.FC<SimulationScene3DProps> = ({
  presetKey,
  impact,
  currentMinute,
}) => {
  const formattedTime = `T+${String(Math.floor(currentMinute / 60)).padStart(2, '0')}:${String(currentMinute % 60).padStart(2, '0')}:00`;

  return (
    <section className="sim-section" aria-label={SIMULATION_SECTION_TITLES.scene3d}>
      <div className="sim-section-header">
        <span className="section-icon">
          <PlaySquare size={18} />
        </span>
        <h2>{SIMULATION_SECTION_TITLES.scene3d}</h2>
      </div>

      <div className="sim-scene-container">
        <ErrorBoundary fallback={<VisualizationPlaceholder />}>
          <SpaceScene scenePreset="simulation" />
        </ErrorBoundary>

        {/* Spatial HUD Overlay */}
        <div className="sim-scene-hud">
          <div className="sim-scene-hud-info">
            <span className="sim-scene-hud-lbl">Simulated Trajectory Clock</span>
            <span className="sim-scene-hud-title" style={{ fontFamily: 'var(--font-family-mono)', color: 'var(--color-accent-blue)' }}>
              {formattedTime}
            </span>
          </div>
          <StatusBadge
            status={impact.riskSeverity}
            label={`SIM HEALTH: ${impact.simulatedHealthScore}% (${presetKey})`}
            pulse
            size="md"
          />
        </div>
      </div>
    </section>
  );
};

export default React.memo(SimulationScene3D);
