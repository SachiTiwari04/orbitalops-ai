import type { GroundStation, AntennaType, FrequencyBand, GroundStationStatus } from '@/types';
import type { StatusType } from '@/components/ui/StatusBadge/types';

export interface GroundStationTableRow {
  id: string;
  name: string;
  code: string;
  countryCity: string;
  coordinates: string;
  antenna_type: AntennaType | 'N/A';
  frequency_band: FrequencyBand | 'N/A';
  max_range_km: number;
  activeContactsCount: number;
  signalQuality: number;
  status: GroundStationStatus;
  rawStation: GroundStation;
}

export interface GroundStationFilterState {
  search: string;
  status: GroundStationStatus | 'ALL';
  frequencyBand: FrequencyBand | 'ALL';
}

export interface GroundStationFormData {
  name: string;
  code: string;
  description: string;
  organization: string;
  country: string;
  city: string;
  latitude: string;
  longitude: string;
  altitude_m: string;
  antenna_type: AntennaType;
  frequency_band: FrequencyBand;
  max_range_km: string;
  status: GroundStationStatus;
}

export interface PassPredictionItem {
  id: string;
  satelliteName: string;
  stationName: string;
  stationCode: string;
  aosTimestamp: string;
  losTimestamp: string;
  durationMinutes: number;
  maxElevationDeg: number;
  estimatedSignalDbm: number;
  linkConfidence: number;
  isNextPass: boolean;
}

export interface PassScheduleFormData {
  satelliteId: string;
  stationId: string;
  startTime: string;
  durationMinutes: string;
}
