import React from 'react';
import { Globe } from 'lucide-react';
import ErrorBoundary from '@/components/ErrorBoundary/ErrorBoundary';
import VisualizationPlaceholder from '@/components/VisualizationPlaceholder/VisualizationPlaceholder';
import { SpaceScene } from '@/visualization';
import { StatusBadge } from '@/components/ui';
import { GS_SECTION_TITLES } from '../constants';
import type { GroundStation } from '@/types';

interface GlobalCoverageMapProps {
  selectedStation: GroundStation | null;
  stations: GroundStation[];
}

const GlobalCoverageMap: React.FC<GlobalCoverageMapProps> = ({ selectedStation, stations }) => {
  return (
    <section className="gs-section" aria-label={GS_SECTION_TITLES.coverageMap}>
      <div className="gs-section-header">
        <span className="section-icon">
          <Globe size={18} />
        </span>
        <h2>{GS_SECTION_TITLES.coverageMap}</h2>
      </div>

      <div className="gs-map-container">
        <ErrorBoundary fallback={<VisualizationPlaceholder />}>
          <SpaceScene scenePreset="groundStations" groundStations={stations} />
        </ErrorBoundary>

        {/* Spatial Map HUD Overlay */}
        <div className="gs-map-hud">
          <div className="gs-map-hud-info">
            <span className="gs-map-hud-lbl">Tracking Station Target</span>
            <span className="gs-map-hud-title">
              {selectedStation ? `${selectedStation.name} (${selectedStation.code})` : 'GLOBAL NETWORK OVERVIEW'}
            </span>
          </div>
          <StatusBadge
            status={selectedStation?.status === 'INACTIVE' ? 'OFFLINE' : 'ONLINE'}
            label={selectedStation ? `RANGE: ${selectedStation.max_range_km ?? 3000} KM` : '3D CONSTELLATION LINK'}
            pulse
            size="md"
          />
        </div>
      </div>
    </section>
  );
};

export default React.memo(GlobalCoverageMap);
