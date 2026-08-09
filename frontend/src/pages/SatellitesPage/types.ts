import type { Satellite, OrbitType, SatelliteType, SatelliteStatus, HealthStatus } from '@/types';
import type { StatusType } from '@/components/ui/StatusBadge/types';

export interface FleetTableRow {
  id: string;
  name: string;
  norad_id: number | string;
  cospar_id: string;
  mission_name: string;
  satellite_type: SatelliteType;
  orbit_type: OrbitType;
  status: SatelliteStatus;
  healthScore: number;
  healthStatus: HealthStatus;
  battery: number;
  signal_strength: number;
  lastContact: string;
  groundStation: string;
  rawSatellite: Satellite;
}

export interface FleetFilterState {
  search: string;
  orbitType: OrbitType | 'ALL';
  status: SatelliteStatus | 'ALL';
}

export interface SatelliteFormData {
  name: string;
  norad_id: string;
  cospar_id: string;
  mission_name: string;
  satellite_type: SatelliteType;
  orbit_type: OrbitType;
  status: SatelliteStatus;
  operator: string;
  manufacturer: string;
  launch_date: string;
  design_life_years: string;
  dry_mass_kg: string;
  description: string;
}

export interface FleetKPISummary {
  totalCount: number;
  healthyCount: number;
  warningCount: number;
  criticalCount: number;
  avgHealth: number;
  avgBattery: number;
  avgSignal: number;
  groundAvailabilityPercent: number;
}
