// ============================================================================
// Operations Configuration Center — Workspace Orchestrator
// Composes all 11 Operations Configuration Center sections.
// Strictly layout compositor — manages platform configuration state.
// ============================================================================

import React, { useState, useEffect, useCallback } from 'react';
import { WorkspaceShell } from '@/components/ui';
import { useAlerts } from '@/contexts/AlertContext';
import { configStorage } from './services/configStorage';
import type { PlatformConfig } from './types';
import { DEFAULT_PLATFORM_CONFIG } from './constants';

import ConfigHeader from './components/ConfigHeader';
import MissionConfigPanel from './components/MissionConfigPanel';
import TelemetryConfigPanel from './components/TelemetryConfigPanel';
import AIConfigPanel from './components/AIConfigPanel';
import AlertRulesPanel from './components/AlertRulesPanel';
import GroundStationConfigPanel from './components/GroundStationConfigPanel';
import SimulationConfigPanel from './components/SimulationConfigPanel';
import AppearanceConfigPanel from './components/AppearanceConfigPanel';
import DiagnosticsPanel from './components/DiagnosticsPanel';
import AboutPanel from './components/AboutPanel';
import ConfigActionsPanel from './components/ConfigActionsPanel';

import './SettingsPage.css';

const SettingsPage: React.FC = () => {
  const { addAlert } = useAlerts();

  // Active Configuration State
  const [config, setConfig] = useState<PlatformConfig>(() => configStorage.loadConfig());
  const [activeProfileName, setActiveProfileName] = useState<string>('Mission Control Default');

  // Sync state with storage on mount
  useEffect(() => {
    const loaded = configStorage.loadConfig();
    setConfig(loaded);
  }, []);

  const handleUpdateMission = useCallback((updated: Partial<PlatformConfig['mission']>) => {
    setConfig((prev) => ({ ...prev, mission: { ...prev.mission, ...updated } }));
  }, []);

  const handleUpdateTelemetry = useCallback((updated: Partial<PlatformConfig['telemetry']>) => {
    setConfig((prev) => ({ ...prev, telemetry: { ...prev.telemetry, ...updated } }));
  }, []);

  const handleUpdateAI = useCallback((updated: Partial<PlatformConfig['ai']>) => {
    setConfig((prev) => ({ ...prev, ai: { ...prev.ai, ...updated } }));
  }, []);

  const handleUpdateAlerts = useCallback((updated: Partial<PlatformConfig['alerts']>) => {
    setConfig((prev) => ({ ...prev, alerts: { ...prev.alerts, ...updated } }));
  }, []);

  const handleUpdateGroundStation = useCallback((updated: Partial<PlatformConfig['groundStation']>) => {
    setConfig((prev) => ({ ...prev, groundStation: { ...prev.groundStation, ...updated } }));
  }, []);

  const handleUpdateSimulation = useCallback((updated: Partial<PlatformConfig['simulation']>) => {
    setConfig((prev) => ({ ...prev, simulation: { ...prev.simulation, ...updated } }));
  }, []);

  const handleUpdateAppearance = useCallback((updated: Partial<PlatformConfig['appearance']>) => {
    setConfig((prev) => ({ ...prev, appearance: { ...prev.appearance, ...updated } }));
  }, []);

  // Save Settings
  const handleSaveConfig = useCallback(() => {
    const success = configStorage.saveConfig(config);
    if (success) {
      addAlert({
        severity: 'SUCCESS',
        category: 'SYSTEM',
        source: 'Configuration Storage',
        message: 'Platform configuration saved and persisted to local storage driver.',
      });
    } else {
      addAlert({
        severity: 'CRITICAL',
        category: 'SYSTEM',
        source: 'Configuration Storage',
        message: 'Failed to persist platform configuration.',
      });
    }
  }, [config, addAlert]);

  // Reset to Factory Defaults
  const handleResetConfig = useCallback(() => {
    const reset = configStorage.resetConfig();
    setConfig(reset);
    setActiveProfileName('Mission Control Default');
    addAlert({
      severity: 'WARNING',
      category: 'SYSTEM',
      source: 'Configuration Storage',
      message: 'Platform configuration restored to factory default baseline.',
    });
  }, [addAlert]);

  // Export JSON
  const handleExportConfig = useCallback(() => {
    const dataStr = JSON.stringify(config, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orbitalops_platform_config_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    addAlert({
      severity: 'SUCCESS',
      category: 'SYSTEM',
      source: 'Configuration Storage',
      message: 'Exported platform configuration JSON schema file.',
    });
  }, [config, addAlert]);

  // Import JSON
  const handleImportConfig = useCallback((imported: PlatformConfig) => {
    setConfig(imported);
    configStorage.saveConfig(imported);
    setActiveProfileName('Custom Imported Profile');
    addAlert({
      severity: 'SUCCESS',
      category: 'SYSTEM',
      source: 'Configuration Storage',
      message: 'Imported and validated external configuration JSON file.',
    });
  }, [addAlert]);

  // Select Preset Profile
  const handleSelectPresetProfile = useCallback((profileName: string) => {
    setActiveProfileName(profileName);
    if (profileName === 'Mission Control Default') {
      setConfig(DEFAULT_PLATFORM_CONFIG);
    } else if (profileName === 'High-Density Telemetry') {
      setConfig((prev) => ({
        ...prev,
        telemetry: { ...prev.telemetry, refreshIntervalSeconds: 1, historyBufferSamples: 1000 },
        appearance: { ...prev.appearance, interfaceDensity: 'COMPACT' },
      }));
    } else if (profileName === 'Low-Bandwidth Mode') {
      setConfig((prev) => ({
        ...prev,
        telemetry: { ...prev.telemetry, refreshIntervalSeconds: 5, liveStreamingEnabled: false },
        appearance: { ...prev.appearance, microAnimationsEnabled: false },
      }));
    }
    addAlert({
      severity: 'INFO',
      category: 'SYSTEM',
      source: 'Profile Preset',
      message: `Applied configuration profile preset: "${profileName}"`,
    });
  }, [addAlert]);

  return (
    <WorkspaceShell>
      {/* Section 1: Configuration Header */}
      <ConfigHeader
        lastUpdatedISO={config.lastUpdatedISO}
        activeProfileName={activeProfileName}
        onSelectPresetProfile={handleSelectPresetProfile}
      />

      {/* Section 2: Mission Parameters */}
      <MissionConfigPanel
        config={config.mission}
        onChange={handleUpdateMission}
      />

      {/* Section 3: Telemetry Configuration */}
      <TelemetryConfigPanel
        config={config.telemetry}
        onChange={handleUpdateTelemetry}
      />

      {/* Section 4: AI Engine Configuration */}
      <AIConfigPanel
        config={config.ai}
        onChange={handleUpdateAI}
      />

      {/* Section 5: Alert Rules & Notifications */}
      <AlertRulesPanel
        config={config.alerts}
        onChange={handleUpdateAlerts}
      />

      {/* Section 6: Ground Station Preferences */}
      <GroundStationConfigPanel
        config={config.groundStation}
        onChange={handleUpdateGroundStation}
      />

      {/* Section 7: Simulation Engine Defaults */}
      <SimulationConfigPanel
        config={config.simulation}
        onChange={handleUpdateSimulation}
      />

      {/* Section 8: Appearance, Theme & UI Density */}
      <AppearanceConfigPanel
        config={config.appearance}
        onChange={handleUpdateAppearance}
      />

      {/* Section 9: Live System Diagnostics & API Health */}
      <DiagnosticsPanel />

      {/* Section 10: About OrbitalOps AI Platform */}
      <AboutPanel />

      {/* Section 11: Configuration Actions & Preset File Operations */}
      <ConfigActionsPanel
        onSave={handleSaveConfig}
        onReset={handleResetConfig}
        onExport={handleExportConfig}
        onImportConfig={handleImportConfig}
      />
    </WorkspaceShell>
  );
};

export default React.memo(SettingsPage);
