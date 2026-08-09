// ============================================================================
// Mission Simulation & What-If Analysis Center — Workspace Orchestrator
// Composes all 11 Mission Simulation sections.
// Strictly layout compositor — manages simulation parameters, playback, and SOP state.
// ============================================================================

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { WorkspaceShell } from '@/components/ui';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { useAlerts } from '@/contexts/AlertContext';
import type {
  SimulationPresetKey,
  ScenarioParameters,
  PlaybackState,
  ScenarioHistoryItem,
} from './types';
import {
  DEFAULT_SCENARIO_PARAMS,
  PRESET_SCENARIOS,
  DEFAULT_RECOVERY_STEPS,
} from './constants';
import { runSimulationEngine } from './utils/simulationEngine';

import SimulationHeader from './components/SimulationHeader';
import ScenarioKPIOverview from './components/ScenarioKPIOverview';
import SimulationScene3D from './components/SimulationScene3D';
import ScenarioBuilder from './components/ScenarioBuilder';
import PlaybackControls from './components/PlaybackControls';
import TelemetryComparison from './components/TelemetryComparison';
import AIImpactAnalysis from './components/AIImpactAnalysis';
import RecoveryPlanner from './components/RecoveryPlanner';
import TradeOffDashboard from './components/TradeOffDashboard';
import ScenarioHistory from './components/ScenarioHistory';
import SimulationActionsPanel from './components/SimulationActionsPanel';

import './SimulationPage.css';

const SimulationPage: React.FC = () => {
  const { history } = useTelemetry();
  const { addAlert } = useAlerts();

  // Active Scenario Preset Key
  const [selectedPreset, setSelectedPreset] = useState<SimulationPresetKey | 'CUSTOM'>('CUSTOM');

  // Scenario Parameters
  const [params, setParams] = useState<ScenarioParameters>(DEFAULT_SCENARIO_PARAMS);

  // Applied SOP Recovery Step IDs
  const [appliedStepIds, setAppliedStepIds] = useState<string[]>([]);

  // Playback State
  const [playback, setPlayback] = useState<PlaybackState>({
    isPlaying: false,
    currentMinute: 0,
    maxMinutes: 24 * 60,
    speed: 1,
  });

  // Scenario History
  const [scenarioHistory, setScenarioHistory] = useState<ScenarioHistoryItem[]>([
    {
      id: 'hist-1',
      presetName: 'Solar Array Degradation (-30%)',
      dateExecuted: new Date(Date.now() - 3600000 * 4).toLocaleTimeString([], { hour12: false }),
      parametersSummary: 'Solar: 70%, Thermal: +2°C, Degradation: 12%',
      healthImpact: '88.5% → 68.2%',
      recoveryStatus: 'ONLINE',
      rawParams: PRESET_SCENARIOS[0]!.params,
    },
    {
      id: 'hist-2',
      presetName: 'Ground Station Comm Loss (12h)',
      dateExecuted: new Date(Date.now() - 3600000 * 24).toLocaleTimeString([], { hour12: false }),
      parametersSummary: 'Comm Blackout: 12h, Thermal: +5°C',
      healthImpact: '88.5% → 52.4%',
      recoveryStatus: 'WARNING',
      rawParams: PRESET_SCENARIOS[2]!.params,
    },
  ]);

  // Run Simulation Math Engine
  const appliedStepsList = useMemo(() => {
    return DEFAULT_RECOVERY_STEPS.filter((step) => appliedStepIds.includes(step.id));
  }, [appliedStepIds]);

  const { simulatedPoints, impact } = useMemo(() => {
    return runSimulationEngine(history, params, appliedStepsList);
  }, [history, params, appliedStepsList]);

  // Playback Animation Effect
  useEffect(() => {
    if (!playback.isPlaying) return;

    const interval = setInterval(() => {
      setPlayback((prev) => {
        const nextMin = prev.currentMinute + prev.speed * 5;
        if (nextMin >= prev.maxMinutes) {
          return { ...prev, currentMinute: prev.maxMinutes, isPlaying: false };
        }
        return { ...prev, currentMinute: nextMin };
      });
    }, 200);

    return () => clearInterval(interval);
  }, [playback.isPlaying, playback.speed]);

  // Handlers
  const handleSelectPreset = useCallback((presetKey: SimulationPresetKey | 'CUSTOM') => {
    setSelectedPreset(presetKey);
    if (presetKey === 'CUSTOM') {
      setParams(DEFAULT_SCENARIO_PARAMS);
    } else {
      const preset = PRESET_SCENARIOS.find((p) => p.key === presetKey);
      if (preset) {
        setParams(preset.params);
        addAlert({
          severity: 'INFO',
          category: 'SIMULATION',
          source: 'Scenario Engine',
          message: `Loaded preset: ${preset.label}`,
        });
      }
    }
  }, [addAlert]);

  const handleChangeParams = useCallback((newParams: Partial<ScenarioParameters>) => {
    setSelectedPreset('CUSTOM');
    setParams((prev) => ({ ...prev, ...newParams }));
  }, []);

  const handleResetParams = useCallback(() => {
    setSelectedPreset('CUSTOM');
    setParams(DEFAULT_SCENARIO_PARAMS);
    setAppliedStepIds([]);
    setPlayback((prev) => ({ ...prev, currentMinute: 0, isPlaying: false }));
    addAlert({
      severity: 'INFO',
      category: 'SIMULATION',
      source: 'Scenario Engine',
      message: 'Reset scenario parameters to nominal baseline.',
    });
  }, [addAlert]);

  const handleToggleStep = useCallback((stepId: string) => {
    setAppliedStepIds((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId]
    );
  }, []);

  const handleExecuteRecovery = useCallback(() => {
    addAlert({
      severity: 'SUCCESS',
      category: 'SIMULATION',
      source: 'Recovery SOP Planner',
      message: `Executed ${appliedStepIds.length} SOP recovery actions. Simulated health score improved.`,
    });
  }, [appliedStepIds.length, addAlert]);

  const handleSavePreset = useCallback((presetName: string) => {
    const newItem: ScenarioHistoryItem = {
      id: `hist-${Date.now()}`,
      presetName,
      dateExecuted: new Date().toLocaleTimeString([], { hour12: false }),
      parametersSummary: `Solar: ${params.solarEfficiencyPercent}%, Thermal: +${params.thermalOffsetCelsius}°C, Blackout: ${params.commBlackoutDurationHours}h`,
      healthImpact: `${impact.baselineHealthScore}% → ${impact.simulatedHealthScore}%`,
      recoveryStatus: impact.riskSeverity,
      rawParams: { ...params },
    };

    setScenarioHistory((prev) => [newItem, ...prev]);
    addAlert({
      severity: 'SUCCESS',
      category: 'SIMULATION',
      source: 'Scenario Storage',
      message: `Saved custom scenario preset: "${presetName}"`,
    });
  }, [params, impact, addAlert]);

  const handleLoadScenarioFromHistory = useCallback((item: ScenarioHistoryItem) => {
    setSelectedPreset('CUSTOM');
    setParams(item.rawParams);
    addAlert({
      severity: 'INFO',
      category: 'SIMULATION',
      source: 'Scenario Storage',
      message: `Loaded scenario from history: "${item.presetName}"`,
    });
  }, [addAlert]);

  const handleExportData = useCallback((format: 'csv' | 'json') => {
    const dataStr = format === 'json'
      ? JSON.stringify(simulatedPoints, null, 2)
      : 'timestamp,minute,actualBattery,simulatedBattery,actualTemp,simulatedTemp,healthScore\n' +
        simulatedPoints.map((p) => `${p.timestamp},${p.minuteOffset},${p.actualBattery},${p.simulatedBattery},${p.actualTemperature},${p.simulatedTemperature},${p.healthScore}`).join('\n');

    const blob = new Blob([dataStr], { type: format === 'json' ? 'application/json' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orbitalops_simulated_trajectory_${selectedPreset}.${format}`;
    a.click();
    URL.revokeObjectURL(url);

    addAlert({
      severity: 'SUCCESS',
      category: 'SIMULATION',
      source: 'Data Export',
      message: `Exported 24-hour simulated trajectory dataset as ${format.toUpperCase()}.`,
    });
  }, [simulatedPoints, selectedPreset, addAlert]);

  const simulatedHealthSparkline = useMemo(() => {
    return simulatedPoints.map((p) => p.healthScore);
  }, [simulatedPoints]);

  return (
    <WorkspaceShell>
      {/* Section 1: Simulation Header */}
      <SimulationHeader
        selectedPreset={selectedPreset}
        onSelectPreset={handleSelectPreset}
      />

      {/* Section 2: Scenario KPI Overview */}
      <ScenarioKPIOverview
        impact={impact}
        simulatedHealthSparkline={simulatedHealthSparkline}
      />

      {/* Section 3: 3D Mission Simulation Canvas */}
      <SimulationScene3D
        presetKey={selectedPreset}
        impact={impact}
        currentMinute={playback.currentMinute}
      />

      {/* Section 4: Interactive Scenario Builder */}
      <ScenarioBuilder
        params={params}
        onChangeParams={handleChangeParams}
        onResetParams={handleResetParams}
      />

      {/* Section 5: Timeline Playback Controls */}
      <PlaybackControls
        playback={playback}
        onTogglePlay={() => setPlayback((prev) => ({ ...prev, isPlaying: !prev.isPlaying }))}
        onReset={() => setPlayback((prev) => ({ ...prev, currentMinute: 0, isPlaying: false }))}
        onSeek={(minute) => setPlayback((prev) => ({ ...prev, currentMinute: minute }))}
        onChangeSpeed={(speed) => setPlayback((prev) => ({ ...prev, speed }))}
      />

      {/* Section 6: Telemetry Comparison */}
      <TelemetryComparison simulatedPoints={simulatedPoints} />

      {/* Section 7: AI Impact Analysis */}
      <AIImpactAnalysis impact={impact} />

      {/* Section 8: Recommended Recovery Planner */}
      <RecoveryPlanner
        recoverySteps={DEFAULT_RECOVERY_STEPS}
        appliedStepIds={appliedStepIds}
        onToggleStep={handleToggleStep}
        onExecuteRecovery={handleExecuteRecovery}
      />

      {/* Section 9: Trade-Off Dashboard */}
      <TradeOffDashboard
        simulatedPoints={simulatedPoints}
        impact={impact}
      />

      {/* Section 10: Scenario History */}
      <ScenarioHistory
        history={scenarioHistory}
        onLoadScenario={handleLoadScenarioFromHistory}
      />

      {/* Section 11: Simulation Actions & Export */}
      <SimulationActionsPanel
        onSavePreset={handleSavePreset}
        onExportData={handleExportData}
        onResetBaseline={handleResetParams}
        currentParams={params}
      />
    </WorkspaceShell>
  );
};

export default React.memo(SimulationPage);
