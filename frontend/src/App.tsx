import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { MissionProvider } from '@/contexts/MissionContext';
import { AlertProvider } from '@/contexts/AlertContext';
import { ConnectionProvider } from '@/contexts/ConnectionContext';
import { TelemetryProvider } from '@/contexts/TelemetryContext';
import { AIProvider } from '@/contexts/AIContext';
import MissionLayout from '@/layouts/MissionLayout/MissionLayout';

const DashboardPage = React.lazy(() => import('@/pages/DashboardPage'));
const TelemetryPage = React.lazy(() => import('@/pages/TelemetryPage'));
const DigitalTwinPage = React.lazy(() => import('@/pages/DigitalTwinPage'));
const AnalyticsPage = React.lazy(() => import('@/pages/AnalyticsPage'));
const SimulationPage = React.lazy(() => import('@/pages/SimulationPage'));
const GroundStationsPage = React.lazy(() => import('@/pages/GroundStationsPage'));
const SatellitesPage = React.lazy(() => import('@/pages/SatellitesPage'));
const SettingsPage = React.lazy(() => import('@/pages/SettingsPage'));
const NotFoundPage = React.lazy(() => import('@/pages/NotFoundPage'));

const SuspenseFallback = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-secondary)' }}>
    Initializing workspace...
  </div>
);

const App: React.FC = () => {
  return (
    <Router>
      <ThemeProvider>
        <ConnectionProvider>
          <AlertProvider>
            <MissionProvider>
              <TelemetryProvider>
                <AIProvider>
                  <Routes>
                    <Route path="/" element={<MissionLayout />}>
                      <Route index element={
                        <Suspense fallback={<SuspenseFallback />}>
                          <DashboardPage />
                        </Suspense>
                      } />
                      <Route path="satellites" element={
                        <Suspense fallback={<SuspenseFallback />}>
                          <SatellitesPage />
                        </Suspense>
                      } />
                      <Route path="telemetry" element={
                        <Suspense fallback={<SuspenseFallback />}>
                          <TelemetryPage />
                        </Suspense>
                      } />
                      <Route path="digital-twin" element={
                        <Suspense fallback={<SuspenseFallback />}>
                          <DigitalTwinPage />
                        </Suspense>
                      } />
                      <Route path="ground-stations" element={
                        <Suspense fallback={<SuspenseFallback />}>
                          <GroundStationsPage />
                        </Suspense>
                      } />
                      <Route path="analytics" element={
                        <Suspense fallback={<SuspenseFallback />}>
                          <AnalyticsPage />
                        </Suspense>
                      } />
                      <Route path="simulation" element={
                        <Suspense fallback={<SuspenseFallback />}>
                          <SimulationPage />
                        </Suspense>
                      } />
                      <Route path="settings" element={
                        <Suspense fallback={<SuspenseFallback />}>
                          <SettingsPage />
                        </Suspense>
                      } />
                      <Route path="*" element={
                        <Suspense fallback={<SuspenseFallback />}>
                          <NotFoundPage />
                        </Suspense>
                      } />
                    </Route>
                  </Routes>
                </AIProvider>
              </TelemetryProvider>
            </MissionProvider>
          </AlertProvider>
        </ConnectionProvider>
      </ThemeProvider>
    </Router>
  );
};

export default App;
