import React, { useState, useMemo } from 'react';
import { Search, Eye, Edit3, Trash2, Filter, ArrowUpDown } from 'lucide-react';
import { StatusBadge, Button } from '@/components/ui';
import type { StatusType } from '@/components/ui/StatusBadge/types';
import type { OrbitType, SatelliteStatus } from '@/types';
import type { FleetTableRow, FleetFilterState } from '../types';
import { FLEET_SECTION_TITLES, ORBIT_TYPE_OPTIONS, SATELLITE_STATUS_OPTIONS } from '../constants';

interface FleetManagementTableProps {
  rows: FleetTableRow[];
  loading: boolean;
  filters: FleetFilterState;
  onFilterChange: (filters: Partial<FleetFilterState>) => void;
  onSelectSatellite: (satelliteId: string) => void;
  onEditSatellite: (row: FleetTableRow) => void;
  onArchiveSatellite: (row: FleetTableRow) => void;
}

function statusToBadge(status: SatelliteStatus): StatusType {
  switch (status) {
    case 'ACTIVE': return 'ONLINE';
    case 'INACTIVE': return 'OFFLINE';
    case 'MAINTENANCE': return 'WARNING';
    case 'DECOMMISSIONED': return 'CRITICAL';
    default: return 'INFO';
  }
}

function healthToColor(score: number): string {
  if (score >= 80) return 'var(--color-accent-green)';
  if (score >= 60) return 'var(--color-accent-amber)';
  return 'var(--color-accent-red)';
}

type SortField = 'name' | 'norad_id' | 'orbit_type' | 'healthScore' | 'status';

const FleetManagementTable: React.FC<FleetManagementTableProps> = ({
  rows,
  loading,
  filters,
  onFilterChange,
  onSelectSatellite,
  onEditSatellite,
  onArchiveSatellite,
}) => {
  const [missionFilter, setMissionFilter] = useState<string>('ALL');
  const [sortField, setSortField] = useState<SortField>('healthScore');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Extract unique mission names
  const missionOptions = useMemo(() => {
    const set = new Set<string>();
    rows.forEach(r => { if (r.mission_name) set.add(r.mission_name); });
    return Array.from(set);
  }, [rows]);

  // Filter & Sort rows
  const processedRows = useMemo(() => {
    let result = rows.filter((row) => {
      const matchSearch =
        filters.search === '' ||
        row.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        String(row.norad_id).includes(filters.search) ||
        row.mission_name.toLowerCase().includes(filters.search.toLowerCase());

      const matchOrbit = filters.orbitType === 'ALL' || row.orbit_type === filters.orbitType;
      const matchStatus = filters.status === 'ALL' || row.status === filters.status;
      const matchMission = missionFilter === 'ALL' || row.mission_name === missionFilter;

      return matchSearch && matchOrbit && matchStatus && matchMission;
    });

    result.sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [rows, filters, missionFilter, sortField, sortDirection]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  return (
    <section className="fleet-section" aria-label={FLEET_SECTION_TITLES.table}>
      <div className="fleet-section-header">
        <span className="section-icon">
          <Filter size={18} />
        </span>
        <h2>{FLEET_SECTION_TITLES.table}</h2>
      </div>

      {/* Filter Controls Bar */}
      <div className="fleet-table-controls">
        <div className="fleet-search-box">
          <Search size={16} style={{ color: 'var(--color-text-tertiary)' }} />
          <input
            type="text"
            placeholder="Search by NORAD ID, Satellite Name, or Mission..."
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            aria-label="Search satellites"
          />
        </div>

        <div className="fleet-filters">
          {/* Orbit Filter */}
          <select
            className="fleet-select"
            value={filters.orbitType}
            onChange={(e) => onFilterChange({ orbitType: e.target.value as OrbitType | 'ALL' })}
            aria-label="Filter by orbit type"
          >
            {ORBIT_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            className="fleet-select"
            value={filters.status}
            onChange={(e) => onFilterChange({ status: e.target.value as SatelliteStatus | 'ALL' })}
            aria-label="Filter by satellite status"
          >
            {SATELLITE_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Mission Filter */}
          <select
            className="fleet-select"
            value={missionFilter}
            onChange={(e) => setMissionFilter(e.target.value)}
            aria-label="Filter by mission"
          >
            <option value="ALL">All Missions</option>
            {missionOptions.map((m) => (
              <option key={m} value={m}>
                Mission: {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Production Grade Custom Table Container with Sticky Header & Clickable Rows */}
      <div className="fleet-table-container">
        <table className="fleet-data-table">
          <thead>
            <tr>
              <th onClick={() => toggleSort('name')} className="sortable-th">
                Satellite Name <ArrowUpDown size={12} />
              </th>
              <th onClick={() => toggleSort('norad_id')} className="sortable-th">
                NORAD ID <ArrowUpDown size={12} />
              </th>
              <th>Mission</th>
              <th onClick={() => toggleSort('orbit_type')} className="sortable-th">
                Orbit <ArrowUpDown size={12} />
              </th>
              <th onClick={() => toggleSort('healthScore')} className="sortable-th">
                Health Score <ArrowUpDown size={12} />
              </th>
              <th>Battery</th>
              <th>Signal</th>
              <th onClick={() => toggleSort('status')} className="sortable-th">
                Status <ArrowUpDown size={12} />
              </th>
              <th>Ground Link</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={10} style={{ textAlign: 'center', padding: '30px', color: 'var(--color-text-tertiary)' }}>
                  Loading Fleet Registry...
                </td>
              </tr>
            ) : processedRows.length === 0 ? (
              <tr>
                <td colSpan={10} style={{ textAlign: 'center', padding: '30px', color: 'var(--color-text-tertiary)' }}>
                  No satellites matching filter criteria.
                </td>
              </tr>
            ) : (
              processedRows.map((row) => (
                <tr key={row.id} className="fleet-row-interactive" onClick={() => onSelectSatellite(row.id)}>
                  <td>
                    <div className="row-name-cell">
                      <span className="row-title">{row.name}</span>
                      <span className="row-subtitle">{row.cospar_id}</span>
                    </div>
                  </td>
                  <td>
                    <span className="row-mono">{row.norad_id}</span>
                  </td>
                  <td>
                    <span className="row-text">{row.mission_name}</span>
                  </td>
                  <td>
                    <span className="priority-badge priority-advisory">{row.orbit_type}</span>
                  </td>
                  <td>
                    <div className="health-bar-container">
                      <div className="health-bar-track">
                        <div 
                          className="health-bar-fill animate-health-fill" 
                          style={{ width: `${row.healthScore}%`, background: healthToColor(row.healthScore) }} 
                        />
                      </div>
                      <span className="health-value-text">{row.healthScore.toFixed(0)}%</span>
                    </div>
                  </td>
                  <td>
                    <span className={`row-mono ${row.battery < 30 ? 'color-red' : ''}`}>{row.battery}%</span>
                  </td>
                  <td>
                    <span className="row-mono">{row.signal_strength} dBm</span>
                  </td>
                  <td>
                    <StatusBadge status={statusToBadge(row.status)} label={row.status} size="sm" />
                  </td>
                  <td>
                    <span className="row-text">{row.groundStation}</span>
                  </td>
                  <td onClick={(e) => e.stopPropagation()} style={{ textAlign: 'right' }}>
                    <div className="row-actions-group">
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<Eye size={14} />}
                        onClick={() => onSelectSatellite(row.id)}
                        title="View Detail Panel"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<Edit3 size={14} />}
                        onClick={() => onEditSatellite(row)}
                        title="Edit Satellite Metadata"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<Trash2 size={14} style={{ color: 'var(--color-accent-red)' }} />}
                        onClick={() => onArchiveSatellite(row)}
                        title="Archive Satellite"
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default React.memo(FleetManagementTable);
