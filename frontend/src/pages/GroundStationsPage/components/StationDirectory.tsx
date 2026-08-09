import React, { useMemo } from 'react';
import { Search, Eye, Edit3, Trash2, Filter } from 'lucide-react';
import { DataTable, StatusBadge, Button } from '@/components/ui';
import type { Column } from '@/components/ui/DataTable/types';
import type { StatusType } from '@/components/ui/StatusBadge/types';
import type { FrequencyBand, GroundStationStatus } from '@/types';
import type { GroundStationTableRow, GroundStationFilterState } from '../types';
import { GS_SECTION_TITLES, FREQUENCY_BAND_OPTIONS, GS_STATUS_OPTIONS } from '../constants';

interface StationDirectoryProps {
  rows: GroundStationTableRow[];
  loading: boolean;
  filters: GroundStationFilterState;
  onFilterChange: (filters: Partial<GroundStationFilterState>) => void;
  onSelectStation: (stationId: string) => void;
  onEditStation: (row: GroundStationTableRow) => void;
  onArchiveStation: (row: GroundStationTableRow) => void;
}

function statusToBadge(status: GroundStationStatus): StatusType {
  switch (status) {
    case 'ACTIVE': return 'ONLINE';
    case 'INACTIVE': return 'OFFLINE';
    case 'MAINTENANCE': return 'WARNING';
    default: return 'INFO';
  }
}

const StationDirectory: React.FC<StationDirectoryProps> = ({
  rows,
  loading,
  filters,
  onFilterChange,
  onSelectStation,
  onEditStation,
  onArchiveStation,
}) => {
  // Filter rows
  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const matchSearch =
        filters.search === '' ||
        row.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        row.code.toLowerCase().includes(filters.search.toLowerCase()) ||
        row.countryCity.toLowerCase().includes(filters.search.toLowerCase());

      const matchStatus = filters.status === 'ALL' || row.status === filters.status;
      const matchBand = filters.frequencyBand === 'ALL' || row.frequency_band === filters.frequencyBand;

      return matchSearch && matchStatus && matchBand;
    });
  }, [rows, filters]);

  // Define columns for DataTable
  const columns: Array<Column<GroundStationTableRow>> = useMemo(
    () => [
      {
        key: 'name',
        header: 'Station Name & Code',
        render: (row) => (
          <div>
            <div style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-text-primary)' }}>
              {row.name}
            </div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-accent-blue)', fontFamily: 'var(--font-family-mono)' }}>
              {row.code}
            </div>
          </div>
        ),
      },
      {
        key: 'countryCity',
        header: 'Location',
        render: (row) => (
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
            {row.countryCity}
          </span>
        ),
      },
      {
        key: 'coordinates',
        header: 'Coordinates',
        render: (row) => (
          <span style={{ fontFamily: 'var(--font-family-mono)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)' }}>
            {row.coordinates}
          </span>
        ),
      },
      {
        key: 'antenna_type',
        header: 'Antenna',
        render: (row) => (
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-primary)' }}>
            {row.antenna_type}
          </span>
        ),
      },
      {
        key: 'frequency_band',
        header: 'Band',
        render: (row) => (
          <span className="priority-badge priority-advisory">
            {row.frequency_band}-Band
          </span>
        ),
      },
      {
        key: 'max_range_km',
        header: 'Max Range',
        render: (row) => (
          <span style={{ fontFamily: 'var(--font-family-mono)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
            {row.max_range_km} km
          </span>
        ),
      },
      {
        key: 'signalQuality',
        header: 'Signal dBm',
        render: (row) => (
          <span style={{ fontFamily: 'var(--font-family-mono)', fontSize: 'var(--font-size-xs)', color: 'var(--color-accent-green)', fontWeight: 'var(--font-weight-bold)' }}>
            {row.signalQuality} dBm
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (row) => <StatusBadge status={statusToBadge(row.status)} label={row.status} size="sm" />,
      },
      {
        key: 'id',
        header: 'Actions',
        render: (row) => (
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
            <Button
              variant="ghost"
              size="sm"
              icon={<Eye size={14} />}
              onClick={() => onSelectStation(row.id)}
              title="View Station Detail"
            />
            <Button
              variant="ghost"
              size="sm"
              icon={<Edit3 size={14} />}
              onClick={() => onEditStation(row)}
              title="Edit Station Metadata"
            />
            <Button
              variant="ghost"
              size="sm"
              icon={<Trash2 size={14} style={{ color: 'var(--color-accent-red)' }} />}
              onClick={() => onArchiveStation(row)}
              title="Archive Ground Station"
            />
          </div>
        ),
      },
    ],
    [onSelectStation, onEditStation, onArchiveStation]
  );

  return (
    <section className="gs-section" aria-label={GS_SECTION_TITLES.directory}>
      <div className="gs-section-header">
        <span className="section-icon">
          <Filter size={18} />
        </span>
        <h2>{GS_SECTION_TITLES.directory}</h2>
      </div>

      {/* Filter Controls Bar */}
      <div className="gs-table-controls">
        <div className="gs-search-box">
          <Search size={16} style={{ color: 'var(--color-text-tertiary)' }} />
          <input
            type="text"
            placeholder="Search by station name, code, country, or city..."
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            aria-label="Search ground stations"
          />
        </div>

        <div className="gs-filters">
          <select
            className="gs-select"
            value={filters.status}
            onChange={(e) => onFilterChange({ status: e.target.value as GroundStationStatus | 'ALL' })}
            aria-label="Filter by network status"
          >
            {GS_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            className="gs-select"
            value={filters.frequencyBand}
            onChange={(e) => onFilterChange({ frequencyBand: e.target.value as FrequencyBand | 'ALL' })}
            aria-label="Filter by frequency band"
          >
            {FREQUENCY_BAND_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Reusable DataTable */}
      <DataTable
        data={filteredRows}
        columns={columns}
        keyExtractor={(row) => row.id}
        loading={loading}
        emptyState="No ground stations matching filter criteria."
      />
    </section>
  );
};

export default React.memo(StationDirectory);
