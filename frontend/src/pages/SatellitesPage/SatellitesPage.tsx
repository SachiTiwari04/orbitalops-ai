// ============================================================================
// Satellite Management & Fleet Operations Center — Workspace Orchestrator
// Composes all 10 Fleet Operations Center sections.
// Strictly layout compositor — manages local drawer & modal states.
// ============================================================================

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { WorkspaceShell } from '@/components/ui';
import { useMission } from '@/contexts/MissionContext';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { useAlerts } from '@/contexts/AlertContext';
import { getSatellites, createSatellite, updateSatellite, archiveSatellite } from '@/services/api';
import type { Satellite } from '@/types';
import type { FleetTableRow, FleetFilterState, SatelliteFormData } from './types';
import { DEFAULT_FORM_DATA } from './constants';

import FleetHeader from './components/FleetHeader';
import FleetKPIOverview from './components/FleetKPIOverview';
import FleetManagementTable from './components/FleetManagementTable';
import SatelliteDetailPanel from './components/SatelliteDetailPanel';
import FleetHealthVisualization from './components/FleetHealthVisualization';
import FleetMissionTimeline from './components/FleetMissionTimeline';
import FleetAIIntelligence from './components/FleetAIIntelligence';
import FleetActions from './components/FleetActions';
import FleetStatistics from './components/FleetStatistics';
import RecentAlerts from './components/RecentAlerts';

import './SatellitesPage.css';

// Satellite preset metrics map for realistic operational diversity
const SATELLITE_METRICS_MAP: Record<string, { health: number; battery: number; signal: number; station: string }> = {
  'OPS-SAT-1': { health: 100, battery: 96, signal: 94, station: 'HOU-01 (Houston)' },
  'OPS-SAT-2': { health: 96, battery: 92, signal: 90, station: 'SVB-01 (Svalbard)' },
  'OPS-SAT-3': { health: 91, battery: 85, signal: 84, station: 'BLR-01 (Bangalore)' },
  'OPS-SAT-4': { health: 87, battery: 68, signal: 76, station: 'HOU-01 (Houston)' },
  'OPS-SAT-5': { health: 98, battery: 94, signal: 92, station: 'BLR-01 (Bangalore)' },
  'OPS-SAT-6': { health: 82, battery: 62, signal: 72, station: 'SVB-01 (Svalbard)' },
  'OPS-SAT-7': { health: 94, battery: 90, signal: 88, station: 'BLR-01 (Bangalore)' },
  'OPS-SAT-8': { health: 74, battery: 45, signal: 62, station: 'SVB-01 (Svalbard)' },
};

const SatellitesPage: React.FC = () => {
  const { satellites: contextSatellites, setActiveSatellite } = useMission();
  const { telemetry, digitalTwin } = useTelemetry();
  const { addAlert } = useAlerts();

  // Local Satellite state (synced with API / Context)
  const [satelliteList, setSatelliteList] = useState<Satellite[]>(contextSatellites);
  const [loading, setLoading] = useState<boolean>(false);

  // Sync with context on boot or fetch if empty
  useEffect(() => {
    if (contextSatellites.length > 0) {
      setSatelliteList(contextSatellites);
    } else {
      getSatellites().then(sats => {
        if (sats.length > 0) setSatelliteList(sats);
      });
    }
  }, [contextSatellites]);

  // Filter State
  const [filters, setFilters] = useState<FleetFilterState>({
    search: '',
    orbitType: 'ALL',
    status: 'ALL',
  });

  const handleFilterChange = useCallback((newFilters: Partial<FleetFilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  // Selected Satellite for Drawer & Modals
  const [selectedSatelliteId, setSelectedSatelliteId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  // Modal States
  const [registerModalOpen, setRegisterModalOpen] = useState<boolean>(false);
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [archiveModalOpen, setArchiveModalOpen] = useState<boolean>(false);
  const [formData, setFormData] = useState<SatelliteFormData>(DEFAULT_FORM_DATA);

  // Build FleetTableRow data for all seeded satellites
  const tableRows: FleetTableRow[] = useMemo(() => {
    return satelliteList.map((sat) => {
      const isPrimary = sat.id === (telemetry?.satellite_id ?? satelliteList[0]?.id);
      const preset = SATELLITE_METRICS_MAP[sat.name] ?? { health: 88, battery: 82, signal: 88, station: 'HOU-01 (Houston)' };
      
      const score = isPrimary && digitalTwin ? digitalTwin.health_score : preset.health;
      const batteryVal = isPrimary && telemetry ? telemetry.battery : preset.battery;
      const signalVal: number = isPrimary && telemetry ? Number(telemetry.signal_strength) : preset.signal;

      return {
        id: sat.id,
        name: sat.name,
        norad_id: sat.norad_id ?? 'N/A',
        cospar_id: sat.cospar_id ?? '2026-001A',
        mission_name: sat.mission_name ?? 'OrbitalOps Mission',
        satellite_type: sat.satellite_type,
        orbit_type: sat.orbit_type,
        status: sat.status,
        healthScore: score,
        healthStatus: score >= 90 ? 'HEALTHY' : score >= 80 ? 'WARNING' : 'CRITICAL',
        battery: batteryVal,
        signal_strength: signalVal,
        lastContact: telemetry ? new Date(telemetry.timestamp).toLocaleTimeString([], { hour12: false }) : '12:00:00',
        groundStation: preset.station,
        rawSatellite: sat,
      };
    });
  }, [satelliteList, telemetry, digitalTwin]);

  // Selected row reference
  const selectedRow = useMemo(() => {
    if (!selectedSatelliteId) return null;
    return tableRows.find((r) => r.id === selectedSatelliteId) ?? null;
  }, [selectedSatelliteId, tableRows]);

  // Actions
  const handleSelectSatellite = useCallback((id: string) => {
    setSelectedSatelliteId(id);
    setActiveSatellite(id);
    setDrawerOpen(true);
  }, [setActiveSatellite]);

  const handleRefreshFleet = useCallback(async () => {
    setLoading(true);
    try {
      const sats = await getSatellites();
      setSatelliteList(sats);
      addAlert({
        severity: 'SUCCESS',
        category: 'FLEET',
        source: 'Fleet Operations',
        message: 'Constellation registry synchronized with API.',
      });
    } catch (err) {
      addAlert({
        severity: 'WARNING',
        category: 'FLEET',
        source: 'Fleet Operations',
        message: 'Failed to refresh fleet registry.',
      });
    } finally {
      setLoading(false);
    }
  }, [addAlert]);

  const handleRegisterSubmit = useCallback(async (data: SatelliteFormData) => {
    setLoading(true);
    try {
      const payload: Partial<Satellite> = {
        name: data.name,
        norad_id: data.norad_id ? parseInt(data.norad_id, 10) : undefined,
        cospar_id: data.cospar_id || undefined,
        mission_name: data.mission_name || undefined,
        satellite_type: data.satellite_type,
        orbit_type: data.orbit_type,
        status: data.status,
        operator: data.operator || undefined,
        manufacturer: data.manufacturer || undefined,
        launch_date: data.launch_date || undefined,
        design_life_years: data.design_life_years ? parseFloat(data.design_life_years) : undefined,
        dry_mass_kg: data.dry_mass_kg ? parseFloat(data.dry_mass_kg) : undefined,
        description: data.description || undefined,
      };

      const created = await createSatellite(payload);
      setSatelliteList((prev) => [...prev, created]);
      addAlert({
        severity: 'SUCCESS',
        category: 'FLEET',
        source: 'Fleet Command',
        message: `Registered new satellite unit: ${created.name}`,
      });
    } catch (err) {
      addAlert({
        severity: 'CRITICAL',
        category: 'FLEET',
        source: 'Fleet Command',
        message: 'Failed to register satellite identity.',
      });
    } finally {
      setLoading(false);
    }
  }, [addAlert]);

  const handleEditOpen = useCallback((row: FleetTableRow) => {
    const sat = row.rawSatellite;
    setSelectedSatelliteId(row.id);
    setFormData({
      name: sat.name,
      norad_id: sat.norad_id ? String(sat.norad_id) : '',
      cospar_id: sat.cospar_id ?? '',
      mission_name: sat.mission_name ?? '',
      satellite_type: sat.satellite_type,
      orbit_type: sat.orbit_type,
      status: sat.status,
      operator: sat.operator ?? '',
      manufacturer: sat.manufacturer ?? '',
      launch_date: sat.launch_date ?? '',
      design_life_years: sat.design_life_years ? String(sat.design_life_years) : '',
      dry_mass_kg: sat.dry_mass_kg ? String(sat.dry_mass_kg) : '',
      description: sat.description ?? '',
    });
    setEditModalOpen(true);
  }, []);

  const handleEditSubmit = useCallback(async (id: string, data: SatelliteFormData) => {
    setLoading(true);
    try {
      const payload: Partial<Satellite> = {
        name: data.name,
        mission_name: data.mission_name || undefined,
        satellite_type: data.satellite_type,
        orbit_type: data.orbit_type,
        description: data.description || undefined,
      };

      const updated = await updateSatellite(id, payload);
      setSatelliteList((prev) => prev.map((s) => (s.id === id ? updated : s)));
      addAlert({
        severity: 'SUCCESS',
        category: 'FLEET',
        source: 'Fleet Command',
        message: `Updated satellite parameters for ${updated.name}`,
      });
    } catch (err) {
      addAlert({
        severity: 'WARNING',
        category: 'FLEET',
        source: 'Fleet Command',
        message: 'Failed to update satellite metadata.',
      });
    } finally {
      setLoading(false);
    }
  }, [addAlert]);

  const handleArchiveOpen = useCallback((row: FleetTableRow) => {
    setSelectedSatelliteId(row.id);
    setArchiveModalOpen(true);
  }, []);

  const handleArchiveConfirm = useCallback(async (id: string) => {
    setLoading(true);
    try {
      await archiveSatellite(id);
      setSatelliteList((prev) => prev.filter((s) => s.id !== id));
      addAlert({
        severity: 'WARNING',
        category: 'FLEET',
        source: 'Fleet Command',
        message: `Archived satellite unit record ${id}`,
      });
    } catch (err) {
      addAlert({
        severity: 'CRITICAL',
        category: 'FLEET',
        source: 'Fleet Command',
        message: 'Failed to archive satellite.',
      });
    } finally {
      setLoading(false);
    }
  }, [addAlert]);

  const handleExport = useCallback((format: 'csv' | 'json') => {
    const dataStr = format === 'json'
      ? JSON.stringify(satelliteList, null, 2)
      : 'name,norad_id,orbit_type,satellite_type,status\n' +
        satelliteList.map((s) => `${s.name},${s.norad_id},${s.orbit_type},${s.satellite_type},${s.status}`).join('\n');

    const blob = new Blob([dataStr], { type: format === 'json' ? 'application/json' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orbitalops_fleet_export.${format}`;
    a.click();
    URL.revokeObjectURL(url);

    addAlert({
      severity: 'SUCCESS',
      category: 'FLEET',
      source: 'Fleet Export',
      message: `Exported constellation data as ${format.toUpperCase()}.`,
    });
  }, [satelliteList, addAlert]);

  return (
    <WorkspaceShell>
      {/* Section 1: Fleet Header */}
      <FleetHeader />

      {/* Section 2: Fleet KPI Overview */}
      <FleetKPIOverview />

      {/* Section 3: Fleet Management Table */}
      <FleetManagementTable
        rows={tableRows}
        loading={loading}
        filters={filters}
        onFilterChange={handleFilterChange}
        onSelectSatellite={handleSelectSatellite}
        onEditSatellite={handleEditOpen}
        onArchiveSatellite={handleArchiveOpen}
      />

      {/* Section 4: Satellite Detail Slide-out Drawer */}
      <SatelliteDetailPanel
        satellite={selectedRow}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      {/* Section 5: Fleet Health & Orbital Distribution */}
      <FleetHealthVisualization />

      {/* Section 6: Fleet Operations Timeline */}
      <FleetMissionTimeline />

      {/* Section 7: Fleet AI Intelligence & Anomaly Assessment */}
      <FleetAIIntelligence />

      {/* Section 8: Fleet Command & Registry Actions (with Modals) */}
      <FleetActions
        onRefresh={handleRefreshFleet}
        onExport={handleExport}
        onRegisterSubmit={handleRegisterSubmit}
        onEditSubmit={handleEditSubmit}
        onArchiveConfirm={handleArchiveConfirm}
        registerModalOpen={registerModalOpen}
        setRegisterModalOpen={setRegisterModalOpen}
        editModalOpen={editModalOpen}
        setEditModalOpen={setEditModalOpen}
        archiveModalOpen={archiveModalOpen}
        setArchiveModalOpen={setArchiveModalOpen}
        selectedRow={selectedRow}
        formData={formData}
        setFormData={setFormData}
      />

      {/* Section 9: Fleet Telemetry Breakdown */}
      <FleetStatistics />

      {/* Section 10: Fleet Alert Monitor */}
      <RecentAlerts />
    </WorkspaceShell>
  );
};

export default React.memo(SatellitesPage);
