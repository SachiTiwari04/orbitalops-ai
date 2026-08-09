// ============================================================================
// Ground Station Operations Center — Workspace Orchestrator
// Composes all 11 Ground Station Operations Center sections.
// Strictly layout compositor — manages local drawer & modal states.
// ============================================================================

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { WorkspaceShell } from '@/components/ui';
import { useMission } from '@/contexts/MissionContext';
import { useAlerts } from '@/contexts/AlertContext';
import { getGroundStations, createGroundStation, updateGroundStation, archiveGroundStation } from '@/services/api';
import type { GroundStation } from '@/types';
import type { GroundStationTableRow, GroundStationFilterState, GroundStationFormData, PassScheduleFormData } from './types';
import { DEFAULT_GS_FORM_DATA } from './constants';

import CommandHeader from './components/CommandHeader';
import OperationalKPIs from './components/OperationalKPIs';
import GlobalCoverageMap from './components/GlobalCoverageMap';
import StationDirectory from './components/StationDirectory';
import StationDetailDrawer from './components/StationDetailDrawer';
import ContactTimeline from './components/ContactTimeline';
import PassPredictor from './components/PassPredictor';
import LinkQualityDashboard from './components/LinkQualityDashboard';
import AICommunicationIntelligence from './components/AICommunicationIntelligence';
import CoverageAnalytics from './components/CoverageAnalytics';
import OperationsPanel from './components/OperationsPanel';

import './GroundStationsPage.css';

const GroundStationsPage: React.FC = () => {
  const { satellites } = useMission();
  const { addAlert } = useAlerts();

  // Ground station state
  const [stationList, setStationList] = useState<GroundStation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Initial fetch
  useEffect(() => {
    let isMounted = true;
    getGroundStations().then((data) => {
      if (isMounted) {
        setStationList(data);
        setLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Directory filter state
  const [filters, setFilters] = useState<GroundStationFilterState>({
    search: '',
    status: 'ALL',
    frequencyBand: 'ALL',
  });

  const handleFilterChange = useCallback((newFilters: Partial<GroundStationFilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  // Selected station for Drawer & Modals
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  // Modal States
  const [registerModalOpen, setRegisterModalOpen] = useState<boolean>(false);
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [archiveModalOpen, setArchiveModalOpen] = useState<boolean>(false);
  const [formData, setFormData] = useState<GroundStationFormData>(DEFAULT_GS_FORM_DATA);

  // Map GroundStation to GroundStationTableRow
  const tableRows: GroundStationTableRow[] = useMemo(() => {
    return stationList.map((gs) => {
      const lat = gs.latitude !== null ? `${gs.latitude.toFixed(2)}°` : '0°';
      const lon = gs.longitude !== null ? `${gs.longitude.toFixed(2)}°` : '0°';

      return {
        id: gs.id,
        name: gs.name,
        code: gs.code,
        countryCity: `${gs.city ?? 'Houston'}, ${gs.country ?? 'USA'}`,
        coordinates: `${lat}, ${lon}`,
        antenna_type: gs.antenna_type ?? 'PARABOLIC',
        frequency_band: gs.frequency_band ?? 'S',
        max_range_km: gs.max_range_km ?? 3000,
        activeContactsCount: gs.status === 'ACTIVE' ? 1 : 0,
        signalQuality: gs.status === 'ACTIVE' ? 88 : 0,
        status: gs.status,
        rawStation: gs,
      };
    });
  }, [stationList]);

  // Selected station object reference
  const selectedRow = useMemo(() => {
    if (!selectedStationId) return null;
    return tableRows.find((r) => r.id === selectedStationId) ?? null;
  }, [selectedStationId, tableRows]);

  // Handlers
  const handleSelectStation = useCallback((id: string) => {
    setSelectedStationId(id);
    setDrawerOpen(true);
  }, []);

  const handleRefreshNetwork = useCallback(async () => {
    setLoading(true);
    try {
      const fresh = await getGroundStations();
      setStationList(fresh);
      addAlert({
        severity: 'SUCCESS',
        category: 'GROUND',
        source: 'Network Operations',
        message: 'Ground station tracking registry synchronized.',
      });
    } catch {
      addAlert({
        severity: 'WARNING',
        category: 'GROUND',
        source: 'Network Operations',
        message: 'Failed to synchronize ground station registry.',
      });
    } finally {
      setLoading(false);
    }
  }, [addAlert]);

  const handleRegisterSubmit = useCallback(async (data: GroundStationFormData) => {
    setLoading(true);
    try {
      const payload: Partial<GroundStation> = {
        name: data.name,
        code: data.code,
        description: data.description || undefined,
        organization: data.organization || undefined,
        country: data.country || undefined,
        city: data.city || undefined,
        latitude: data.latitude ? parseFloat(data.latitude) : undefined,
        longitude: data.longitude ? parseFloat(data.longitude) : undefined,
        altitude_m: data.altitude_m ? parseFloat(data.altitude_m) : undefined,
        antenna_type: data.antenna_type,
        frequency_band: data.frequency_band,
        max_range_km: data.max_range_km ? parseFloat(data.max_range_km) : undefined,
        status: data.status,
      };

      const created = await createGroundStation(payload);
      setStationList((prev) => [...prev, created]);
      addAlert({
        severity: 'SUCCESS',
        category: 'GROUND',
        source: 'Ground Command',
        message: `Registered new ground station node: ${created.name} (${created.code})`,
      });
    } catch {
      addAlert({
        severity: 'CRITICAL',
        category: 'GROUND',
        source: 'Ground Command',
        message: 'Failed to register ground station node.',
      });
    } finally {
      setLoading(false);
    }
  }, [addAlert]);

  const handleEditOpen = useCallback((row: GroundStationTableRow) => {
    const gs = row.rawStation;
    setSelectedStationId(row.id);
    setFormData({
      name: gs.name,
      code: gs.code,
      description: gs.description ?? '',
      organization: gs.organization ?? '',
      country: gs.country ?? '',
      city: gs.city ?? '',
      latitude: gs.latitude !== null ? String(gs.latitude) : '',
      longitude: gs.longitude !== null ? String(gs.longitude) : '',
      altitude_m: gs.altitude_m !== null ? String(gs.altitude_m) : '',
      antenna_type: gs.antenna_type ?? 'PARABOLIC',
      frequency_band: gs.frequency_band ?? 'S',
      max_range_km: gs.max_range_km !== null ? String(gs.max_range_km) : '',
      status: gs.status,
    });
    setEditModalOpen(true);
  }, []);

  const handleEditSubmit = useCallback(async (id: string, data: GroundStationFormData) => {
    setLoading(true);
    try {
      const payload: Partial<GroundStation> = {
        name: data.name,
        organization: data.organization || undefined,
        antenna_type: data.antenna_type,
        max_range_km: data.max_range_km ? parseFloat(data.max_range_km) : undefined,
        description: data.description || undefined,
      };

      const updated = await updateGroundStation(id, payload);
      setStationList((prev) => prev.map((g) => (g.id === id ? updated : g)));
      addAlert({
        severity: 'SUCCESS',
        category: 'GROUND',
        source: 'Ground Command',
        message: `Updated parameters for ground station ${updated.code}`,
      });
    } catch {
      addAlert({
        severity: 'WARNING',
        category: 'GROUND',
        source: 'Ground Command',
        message: 'Failed to update ground station metadata.',
      });
    } finally {
      setLoading(false);
    }
  }, [addAlert]);

  const handleArchiveOpen = useCallback((row: GroundStationTableRow) => {
    setSelectedStationId(row.id);
    setArchiveModalOpen(true);
  }, []);

  const handleArchiveConfirm = useCallback(async (id: string) => {
    setLoading(true);
    try {
      await archiveGroundStation(id);
      setStationList((prev) => prev.filter((g) => g.id !== id));
      addAlert({
        severity: 'WARNING',
        category: 'GROUND',
        source: 'Ground Command',
        message: `Archived ground station node ${id}`,
      });
    } catch {
      addAlert({
        severity: 'CRITICAL',
        category: 'GROUND',
        source: 'Ground Command',
        message: 'Failed to archive ground station.',
      });
    } finally {
      setLoading(false);
    }
  }, [addAlert]);

  const handleSchedulePassSubmit = useCallback((data: PassScheduleFormData) => {
    addAlert({
      severity: 'SUCCESS',
      category: 'GROUND',
      source: 'Pass Scheduler',
      message: `Scheduled ${data.durationMinutes}-min pass sequence starting at ${data.startTime} UTC.`,
    });
  }, [addAlert]);

  const handleExport = useCallback((format: 'csv' | 'json') => {
    const dataStr = format === 'json'
      ? JSON.stringify(stationList, null, 2)
      : 'name,code,country,city,antenna_type,frequency_band,status\n' +
        stationList.map((g) => `${g.name},${g.code},${g.country},${g.city},${g.antenna_type},${g.frequency_band},${g.status}`).join('\n');

    const blob = new Blob([dataStr], { type: format === 'json' ? 'application/json' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orbitalops_ground_stations_export.${format}`;
    a.click();
    URL.revokeObjectURL(url);

    addAlert({
      severity: 'SUCCESS',
      category: 'GROUND',
      source: 'Network Export',
      message: `Exported ground station registry as ${format.toUpperCase()}.`,
    });
  }, [stationList, addAlert]);

  const onlineCount = useMemo(() => stationList.filter((s) => s.status === 'ACTIVE').length, [stationList]);

  return (
    <WorkspaceShell>
      {/* Section 1: Command Header */}
      <CommandHeader totalStations={stationList.length} onlineStations={onlineCount} />

      {/* Section 2: Operational KPIs */}
      <OperationalKPIs stations={stationList} />

      {/* Section 3: Global Coverage Map (Primary Feature) */}
      <GlobalCoverageMap 
        selectedStation={selectedRow?.rawStation ?? null} 
        stations={stationList} 
      />

      {/* Section 4: Ground Station Directory */}
      <StationDirectory
        rows={tableRows}
        loading={loading}
        filters={filters}
        onFilterChange={handleFilterChange}
        onSelectStation={handleSelectStation}
        onEditStation={handleEditOpen}
        onArchiveStation={handleArchiveOpen}
      />

      {/* Section 5: Station Detail Slide-out Drawer */}
      <StationDetailDrawer
        station={selectedRow}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      {/* Section 6: Contact Operations Timeline */}
      <ContactTimeline />

      {/* Section 7: Pass Predictor */}
      <PassPredictor />

      {/* Section 8: Link Quality Dashboard */}
      <LinkQualityDashboard />

      {/* Section 9: AI Communication Intelligence */}
      <AICommunicationIntelligence stations={stationList} />

      {/* Section 10: Coverage Analytics */}
      <CoverageAnalytics stations={stationList} />

      {/* Section 11: Operations Panel & Modals */}
      <OperationsPanel
        onRefresh={handleRefreshNetwork}
        onExport={handleExport}
        onRegisterSubmit={handleRegisterSubmit}
        onEditSubmit={handleEditSubmit}
        onArchiveConfirm={handleArchiveConfirm}
        onSchedulePassSubmit={handleSchedulePassSubmit}
        satellites={satellites}
        stations={stationList}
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
    </WorkspaceShell>
  );
};

export default React.memo(GroundStationsPage);
