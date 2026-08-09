import React, { useMemo } from 'react';
import { Signal } from 'lucide-react';
import { ChartContainer, AreaChart, ChartToolbar } from '@/components/charts';
import type { TimeSeriesPoint } from '@/components/charts';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { calculateNetworkStats } from '../utils/analyticsEngine';
import { ANALYTICS_SECTION_TITLES } from '../constants';

const DownlinkThroughputAnalytics: React.FC = () => {
  const { history } = useTelemetry();

  const throughputData = useMemo<TimeSeriesPoint[]>(() => {
    if (!history || history.length === 0) {
      const now = Date.now();
      return Array.from({ length: 12 }).map((_, i) => ({
        timestamp: new Date(now - (12 - i) * 60000).toISOString(),
        downlinkMbps: 120 + (i % 4) * 8,
        uplinkMbps: 25 + (i % 3) * 2,
      })) as unknown as TimeSeriesPoint[];
    }

    return history.map((pt) => ({
      timestamp: pt.timestamp,
      downlinkMbps: Math.round(pt.signal_strength * 1.4),
      uplinkMbps: Math.round(pt.signal_strength * 0.3),
    })) as unknown as TimeSeriesPoint[];
  }, [history]);

  const netStats = useMemo(() => calculateNetworkStats(history), [history]);

  const seriesConfig = [
    {
      dataKey: 'downlinkMbps',
      label: 'Payload Downlink Rate (Mbps)',
      color: 'var(--color-accent-green)',
      strokeWidth: 2,
    },
    {
      dataKey: 'uplinkMbps',
      label: 'Telemetry Uplink Rate (Mbps)',
      color: 'var(--color-accent-blue)',
      strokeWidth: 2,
    },
  ];

  const formatXAxis = (tickItem: string | number) => {
    try {
      const d = new Date(tickItem);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return String(tickItem);
    }
  };

  return (
    <section className="an-section" aria-label={ANALYTICS_SECTION_TITLES.downlink}>
      <div className="an-section-header">
        <span className="section-icon">
          <Signal size={18} />
        </span>
        <h2>{ANALYTICS_SECTION_TITLES.downlink}</h2>
        <span className="an-scope-chip green">GROUND NETWORK • 5 ACTIVE STATIONS</span>
      </div>

      <ChartContainer
        title="Network Downlink & Uplink Bandwidth Profile"
        subtitle="S/X/Ka-Band radio frequency throughput and payload transmission volume across 5 tracking stations"
        toolbar={
          <ChartToolbar
            rightSlot={
              <span style={{ fontSize: '11px', color: 'var(--color-accent-green)' }}>
                Peak Throughput: {netStats.peakThroughputMbps} Mbps
              </span>
            }
          />
        }
      >
        <div style={{ height: '260px', width: '100%' }}>
          <AreaChart
            data={throughputData}
            series={seriesConfig}
            xAxis={{ tickFormatter: formatXAxis }}
            showLegend
          />
        </div>
      </ChartContainer>
    </section>
  );
};

export default React.memo(DownlinkThroughputAnalytics);
