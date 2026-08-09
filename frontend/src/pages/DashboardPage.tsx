import React from 'react';
import MissionPanel from '@/components/MissionPanel/MissionPanel';
import VisualizationPlaceholder from '@/components/VisualizationPlaceholder/VisualizationPlaceholder';
import AnalyticsGrid from '@/components/AnalyticsGrid/AnalyticsGrid';
import ErrorBoundary from '@/components/ErrorBoundary/ErrorBoundary';
import { SpaceScene } from '@/visualization';
import { WorkspaceShell } from '@/components/ui';
import './DashboardPage.css';

const DashboardPage: React.FC = () => {
  return (
    <WorkspaceShell>
      <div className="dashboard-page-flow">
        {/* Top Row: 3D Earth Visualization (Left) + Live Telemetry Sidebar (Right) */}
        <div className="dashboard-top-row">
          <div className="dashboard-earth-container">
            <ErrorBoundary fallback={<VisualizationPlaceholder />}>
              <SpaceScene scenePreset="dashboard" />
            </ErrorBoundary>
          </div>

          <div className="dashboard-sidebar-container">
            <MissionPanel />
          </div>
        </div>

        {/* Full-Width Analytics Grid across 100% of the viewport width */}
        <div className="dashboard-analytics-section">
          <AnalyticsGrid />
        </div>
      </div>
    </WorkspaceShell>
  );
};

export default React.memo(DashboardPage);
