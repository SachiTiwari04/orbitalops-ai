import type { AntennaType, FrequencyBand, GroundStationStatus } from '@/types';
import type { GroundStationFormData } from '../types';

export const GS_SECTION_TITLES = {
  header: 'Ground Station Operations Center',
  kpi: 'Operational Ground Network KPIs',
  coverageMap: 'Global Coverage & Active Radio Links',
  directory: 'Ground Station Network Directory',
  timeline: 'Ground Contact Operations Timeline',
  passPredictor: 'Orbital Pass Predictor & Schedule',
  linkQuality: 'RF Link Quality & Signal Performance',
  aiIntelligence: 'AI Communication Intelligence & Handover Analysis',
  analytics: 'Network Coverage & Data Volume Analytics',
  actions: 'Ground Command & Network Operations',
} as const;

export const ANTENNA_TYPE_OPTIONS: Array<{ label: string; value: AntennaType }> = [
  { label: 'Parabolic Reflector Dish', value: 'PARABOLIC' },
  { label: 'Phased Array Radar', value: 'PHASED_ARRAY' },
  { label: 'Yagi-Uda Array', value: 'YAGI' },
  { label: 'Helical Antenna', value: 'HELICAL' },
];

export const FREQUENCY_BAND_OPTIONS: Array<{ label: string; value: FrequencyBand | 'ALL' }> = [
  { label: 'All Frequency Bands', value: 'ALL' },
  { label: 'S-Band (2.0–4.0 GHz)', value: 'S' },
  { label: 'X-Band (8.0–12.0 GHz)', value: 'X' },
  { label: 'Ka-Band (26.5–40.0 GHz)', value: 'KA' },
  { label: 'Ku-Band (12.0–18.0 GHz)', value: 'KU' },
  { label: 'L-Band (1.0–2.0 GHz)', value: 'L' },
  { label: 'C-Band (4.0–8.0 GHz)', value: 'C' },
  { label: 'UHF (300 MHz–3 GHz)', value: 'UHF' },
  { label: 'VHF (30–300 MHz)', value: 'VHF' },
];

export const GS_STATUS_OPTIONS: Array<{ label: string; value: GroundStationStatus | 'ALL' }> = [
  { label: 'All Network Statuses', value: 'ALL' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
  { label: 'Maintenance', value: 'MAINTENANCE' },
];

export const DEFAULT_GS_FORM_DATA: GroundStationFormData = {
  name: '',
  code: '',
  description: '',
  organization: 'OrbitalOps Space Operations',
  country: 'USA',
  city: 'Houston',
  latitude: '29.55',
  longitude: '-95.10',
  altitude_m: '10',
  antenna_type: 'PARABOLIC',
  frequency_band: 'S',
  max_range_km: '3000',
  status: 'ACTIVE',
};
