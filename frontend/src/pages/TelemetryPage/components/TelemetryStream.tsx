import React, { useMemo, useState, useCallback } from 'react';
import { Radio } from 'lucide-react';
import { DataTable, EmptyState } from '@/components/ui';
import { useTelemetry } from '@/contexts/TelemetryContext';
import type { Column } from '@/components/ui/DataTable/types';
import type { TelemetryHistoryPoint } from '@/types';
import { SECTION_TITLES, PLACEHOLDER_TEXT, STREAM_PARAMETERS, MAX_PACKET_HISTORY } from '../constants';
import type { TelemetryPacket } from '../types';
import PacketInspector from './PacketInspector';

/**
 * TelemetryStream
 *
 * "What data is arriving?"
 * Displays the live telemetry stream using DataTable.
 * Transforms TelemetryHistoryPoints into TelemetryPackets for display.
 * Manages row selection to trigger PacketInspector drawer.
 */

function formatTimestamp(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }) + '.' + String(d.getMilliseconds()).padStart(3, '0');
  } catch {
    return iso;
  }
}

function determineSeverity(point: TelemetryHistoryPoint): 'NOMINAL' | 'WARNING' | 'CRITICAL' {
  if (point.battery < 30 || point.signal_strength < 50) return 'CRITICAL';
  if (point.battery < 50 || point.signal_strength < 70 || point.temperature > 35) return 'WARNING';
  return 'NOMINAL';
}

function historyToPackets(history: TelemetryHistoryPoint[]): TelemetryPacket[] {
  const packets: TelemetryPacket[] = [];

  // Iterate history in reverse (newest first)
  for (let i = history.length - 1; i >= 0; i--) {
    const point = history[i];
    if (!point) continue;
    const severity = determineSeverity(point);
    const paramIndex = i % STREAM_PARAMETERS.length;
    const param = STREAM_PARAMETERS[paramIndex];
    if (!param) continue;

    const value = point[param.field];

    packets.push({
      id: `pkt-${point.timestamp}-${param.field}`,
      timestamp: point.timestamp,
      packetId: `PKT-${String(i).padStart(5, '0')}`,
      subsystem: param.subsystem,
      parameter: param.parameter,
      value: typeof value === 'number' ? value : 0,
      unit: param.unit,
      severity,
      source: 'Telemetry Link',
      rawValue: `0x${Math.abs(Math.round((typeof value === 'number' ? value : 0) * 100)).toString(16).toUpperCase().padStart(4, '0')}`,
      qualityFlag: severity === 'CRITICAL' ? 'SUSPECT' : 'GOOD',
    });
  }

  return packets.slice(0, MAX_PACKET_HISTORY); // Cap rows for performance
}

const COLUMNS: Column<TelemetryPacket>[] = [
  {
    key: 'timestamp',
    header: 'Timestamp',
    render: (row) => (
      <span className="mono-timestamp">{formatTimestamp(row.timestamp)}</span>
    ),
  },
  {
    key: 'packetId',
    header: 'Packet ID',
    render: (row) => <span className="mono-value">{row.packetId}</span>,
  },
  {
    key: 'subsystem',
    header: 'Subsystem',
  },
  {
    key: 'parameter',
    header: 'Parameter',
  },
  {
    key: 'value',
    header: 'Value',
    render: (row) => (
      <span className="mono-value">
        {typeof row.value === 'number' ? row.value.toFixed(1) : row.value}
      </span>
    ),
  },
  {
    key: 'unit',
    header: 'Units',
  },
  {
    key: 'severity',
    header: 'Severity',
    render: (row) => (
      <span className={`severity-badge severity-${row.severity.toLowerCase()}`}>
        {row.severity}
      </span>
    ),
  },
  {
    key: 'source',
    header: 'Source',
    render: (row) => (
      <span className="mono-timestamp">{row.source}</span>
    ),
  },
];

const TelemetryStream: React.FC = () => {
  const { history, telemetry } = useTelemetry();
  const [selectedPacket, setSelectedPacket] = useState<TelemetryPacket | null>(null);

  const isLoading = !telemetry;

  const packets = useMemo(() => historyToPackets(history), [history]);

  const handleRowClick = useCallback((packet: TelemetryPacket) => {
    setSelectedPacket((prev) =>
      prev?.id === packet.id ? null : packet
    );
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setSelectedPacket(null);
  }, []);

  return (
    <section
      className="telemetry-section"
      aria-label={SECTION_TITLES.telemetryStream}
    >
      <div className="telemetry-section-header">
        <span className="section-icon">
          <Radio size={18} />
        </span>
        <h2>{SECTION_TITLES.telemetryStream}</h2>
      </div>

      <div className="telemetry-stream-wrapper">
        <DataTable<TelemetryPacket>
          data={packets}
          columns={COLUMNS.map((col) => ({
            ...col,
            render: col.render
              ? (row: TelemetryPacket) => (
                  <div
                    onClick={() => handleRowClick(row)}
                    style={{ cursor: 'pointer' }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect packet ${row.packetId}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleRowClick(row);
                      }
                    }}
                  >
                    {col.render!(row)}
                  </div>
                )
              : (row: TelemetryPacket) => (
                  <div
                    onClick={() => handleRowClick(row)}
                    style={{ cursor: 'pointer' }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect packet ${row.packetId}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleRowClick(row);
                      }
                    }}
                  >
                    {row[col.key] as React.ReactNode}
                  </div>
                ),
          }))}
          keyExtractor={(item) => item.id}
          loading={isLoading}
          emptyState={
            <EmptyState
              icon={<Radio size={32} />}
              title={PLACEHOLDER_TEXT.noTelemetry}
              description="Ensure a satellite is selected and the telemetry link is active."
            />
          }
        />
      </div>

      <PacketInspector
        packet={selectedPacket}
        isOpen={selectedPacket !== null}
        onClose={handleCloseDrawer}
      />
    </section>
  );
};

export default React.memo(TelemetryStream);
