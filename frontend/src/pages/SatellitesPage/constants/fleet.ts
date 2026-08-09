import type { OrbitType, SatelliteType, SatelliteStatus } from '@/types';
import type { SatelliteFormData } from '../types';

export const FLEET_SECTION_TITLES = {
  header: 'Fleet Operations Center',
  kpi: 'Fleet KPI & Health Overview',
  table: 'Active Constellation Registry',
  visualization: 'Fleet Health & Orbital Distribution',
  timeline: 'Fleet Operations Timeline',
  aiIntelligence: 'Fleet AI Intelligence & Anomaly Assessment',
  actions: 'Fleet Command & Registry Actions',
  statistics: 'Fleet Telemetry Breakdown',
  alerts: 'Fleet Alert Monitor',
} as const;

export const ORBIT_TYPE_OPTIONS: Array<{ label: string; value: OrbitType | 'ALL' }> = [
  { label: 'All Orbits', value: 'ALL' },
  { label: 'Low Earth Orbit (LEO)', value: 'LEO' },
  { label: 'Medium Earth Orbit (MEO)', value: 'MEO' },
  { label: 'Geostationary (GEO)', value: 'GEO' },
  { label: 'Sun-Synchronous (SSO)', value: 'SSO' },
  { label: 'High Earth Orbit (HEO)', value: 'HEO' },
  { label: 'Polar Orbit', value: 'POLAR' },
];

export const SATELLITE_STATUS_OPTIONS: Array<{ label: string; value: SatelliteStatus | 'ALL' }> = [
  { label: 'All Statuses', value: 'ALL' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
  { label: 'Maintenance', value: 'MAINTENANCE' },
  { label: 'Decommissioned', value: 'DECOMMISSIONED' },
];

export const SATELLITE_TYPE_OPTIONS: Array<{ label: string; value: SatelliteType }> = [
  { label: 'Earth Observation', value: 'EARTH_OBSERVATION' },
  { label: 'Communication Relay', value: 'COMMUNICATION' },
  { label: 'Navigation & PNT', value: 'NAVIGATION' },
  { label: 'Scientific Payload', value: 'SCIENTIFIC' },
  { label: 'Military Defense', value: 'MILITARY' },
  { label: 'Weather Tracking', value: 'WEATHER' },
];

export const DEFAULT_FORM_DATA: SatelliteFormData = {
  name: '',
  norad_id: '',
  cospar_id: '',
  mission_name: 'OrbitalOps Primary',
  satellite_type: 'EARTH_OBSERVATION',
  orbit_type: 'LEO',
  status: 'ACTIVE',
  operator: 'OrbitalOps Aerospace',
  manufacturer: 'OrbitalOps Space Systems',
  launch_date: new Date().toISOString().split('T')[0]!,
  design_life_years: '5',
  dry_mass_kg: '420.5',
  description: '',
};
