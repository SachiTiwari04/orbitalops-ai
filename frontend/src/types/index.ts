// ============================================================================
// OrbitalOps AI — Type Definitions
// Maps directly to backend Pydantic schemas at backend/app/schemas/
// ============================================================================

// --- Satellite Types (from backend/app/models/satellite.py) ---
export type SatelliteType = 'EARTH_OBSERVATION' | 'COMMUNICATION' | 'NAVIGATION' | 'SCIENTIFIC' | 'MILITARY' | 'WEATHER' | 'EXPERIMENTAL' | 'TECHNOLOGY_DEMONSTRATION';
export type OrbitType = 'LEO' | 'MEO' | 'GEO' | 'SSO' | 'HEO' | 'POLAR';
export type SatelliteStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'DECOMMISSIONED';

export interface Satellite {
  id: string;
  name: string;
  norad_id: number | null;
  cospar_id: string | null;
  mission_name: string | null;
  satellite_type: SatelliteType;
  orbit_type: OrbitType;
  status: SatelliteStatus;
  operator: string | null;
  manufacturer: string | null;
  launch_date: string | null;
  design_life_years: number | null;
  dry_mass_kg: number | null;
  description: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

// --- Telemetry Types (from backend/app/schemas/telemetry.py) ---
export type HealthStatus = 'HEALTHY' | 'WARNING' | 'CRITICAL';
export type CommunicationStatus = 'CONNECTED' | 'DEGRADED' | 'LOST';
export type SpacecraftMode = 'NOMINAL' | 'SAFE_MODE' | 'SCIENCE' | 'MANEUVER' | 'EMERGENCY';
export type OrbitPhase = 'SUNLIGHT' | 'ECLIPSE';

export interface TelemetryRecord {
  id: string;
  satellite_id: string;
  battery: number;
  temperature: number;
  voltage: number;
  current: number;
  latitude: number;
  longitude: number;
  altitude: number;
  speed: number;
  health_status: HealthStatus;
  signal_strength: number;
  timestamp: string;
}

// --- Digital Twin Types (from backend/app/schemas/digital_twin.py) ---
export type OperationalStatus = 'NOMINAL' | 'DRIFTING' | 'CRITICAL';

export interface DigitalTwinState {
  satellite_id: string;
  timestamp: string;
  health_score: number;
  battery_percentage: number;
  temperature: number;
  signal_strength: number;
  operational_status: OperationalStatus;
  warnings: string[];
  recommendations: string[];
}

// --- Ground Station Types (from backend/app/schemas/ground_station.py) ---
export type AntennaType = 'PARABOLIC' | 'PHASED_ARRAY' | 'YAGI' | 'HELICAL';
export type FrequencyBand = 'S' | 'X' | 'KA' | 'KU' | 'L' | 'C' | 'UHF' | 'VHF';
export type GroundStationStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';

export interface GroundStation {
  id: string;
  name: string;
  code: string;
  description: string | null;
  organization: string | null;
  country: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  altitude_m: number | null;
  antenna_type: AntennaType | null;
  frequency_band: FrequencyBand | null;
  max_range_km: number | null;
  status: GroundStationStatus;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

// --- AI Diagnosis Types (from backend/app/schemas/ai.py) ---
export type Severity = 'INFO' | 'WARNING' | 'CRITICAL';

export interface AIDiagnosis {
  summary: string;
  root_causes: string[];
  recommendations: string[];
  confidence: number;
  severity: Severity;
  generated_at: string;
}

// --- UI / Dashboard Types ---
export type MetricStatus = 'nominal' | 'warning' | 'critical';
export type MetricTrend = 'up' | 'down' | 'stable';

export interface MetricData {
  label: string;
  value: number | string;
  unit: string;
  status: MetricStatus;
  trend: MetricTrend;
  icon: string;
}

export interface MissionEvent {
  id: string;
  timestamp: string;
  type: 'info' | 'warning' | 'critical' | 'success';
  message: string;
  source: string;
}

export interface SystemMetrics {
  cpu_usage: number;
  memory_usage: number;
  power_consumption: number;
  uptime_hours: number;
}

export interface TelemetryHistoryPoint {
  timestamp: string;
  latitude: number;
  longitude: number;
  battery: number;
  temperature: number;
  signal_strength: number;
  altitude: number;
  speed: number;
  voltage: number;
  current: number;
}

export interface MissionInfo {
  name: string;
  id: string;
  status: OperationalStatus;
  startTime: string;
  activeSatelliteId: string | null;
}
