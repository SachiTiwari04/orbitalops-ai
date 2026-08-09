import React, { useMemo } from 'react';
import { BarChart3, Database, ShieldCheck, Cpu } from 'lucide-react';
import { ChartContainer, BarChart, ChartToolbar } from '@/components/charts';
import type { TimeSeriesPoint } from '@/components/charts';
import { GlassCard } from '@/components/ui';
import { GS_SECTION_TITLES } from '../constants';
import type { GroundStation } from '@/types';

interface CoverageAnalyticsProps {
  stations: GroundStation[];
}

const CoverageAnalytics: React.FC<CoverageAnalyticsProps> = ({ stations }) => {
  // Compute Regional Distribution
  const regionalData = useMemo<TimeSeriesPoint[]>(() => {
    const regions: Record<string, number> = {
      Americas: 0,
      Europe: 0,
      'Asia-Pacific': 0,
      Polar: 0,
    };

    stations.forEach((s) => {
      const c = (s.country || '').toLowerCase();
      if (c.includes('usa') || c.includes('united states') || c.includes('america')) {
        regions['Americas'] = (regions['Americas'] ?? 0) + 1;
      } else if (c.includes('spain') || c.includes('germany') || c.includes('france') || c.includes('uk')) {
        regions['Europe'] = (regions['Europe'] ?? 0) + 1;
      } else if (c.includes('india') || c.includes('japan') || c.includes('australia') || c.includes('china')) {
        regions['Asia-Pacific'] = (regions['Asia-Pacific'] ?? 0) + 1;
      } else {
        regions['Polar'] = (regions['Polar'] ?? 0) + 1;
      }
    });

    return Object.entries(regions).map(([region, count]) => ({
      timestamp: region,
      count,
    })) as unknown as TimeSeriesPoint[];
  }, [stations]);

  const regionalSeries = [
    {
      dataKey: 'count',
      label: 'Stations per Region',
      color: 'var(--color-accent-blue)',
    },
  ];

  return (
    <section className="gs-section" aria-label={GS_SECTION_TITLES.analytics}>
      <div className="gs-section-header">
        <span className="section-icon">
          <BarChart3 size={18} />
        </span>
        <h2>{GS_SECTION_TITLES.analytics}</h2>
      </div>

      <div className="gs-charts-grid">
        {/* Regional Station Density BarChart */}
        <ChartContainer
          title="Regional Station Infrastructure Distribution"
          subtitle="Ground station node count deployed across geographic sectors"
          toolbar={<ChartToolbar rightSlot={<span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>Total: {stations.length}</span>} />}
        >
          <div style={{ height: '240px', width: '100%' }}>
            <BarChart data={regionalData} series={regionalSeries} />
          </div>
        </ChartContainer>

        {/* Analytics Breakdown Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
          <GlassCard variant="default">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--color-accent-green)', fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', textTransform: 'uppercase' }}>
                <ShieldCheck size={16} /> Contact Success Rate
              </div>
              <span style={{ fontSize: 'var(--font-size-xxl)', fontWeight: 'var(--font-weight-bold)', fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-primary)' }}>
                99.4%
              </span>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)' }}>
                1,420 successful downlinks without RF loss in last 30 days
              </span>
            </div>
          </GlassCard>

          <GlassCard variant="default">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--color-accent-blue)', fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', textTransform: 'uppercase' }}>
                <Database size={16} /> Total Downlink Volume
              </div>
              <span style={{ fontSize: 'var(--font-size-xxl)', fontWeight: 'var(--font-weight-bold)', fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-primary)' }}>
                4.8 TB
              </span>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)' }}>
                High-resolution payload optical & telemetry data
              </span>
            </div>
          </GlassCard>

          <GlassCard variant="default">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--color-accent-amber)', fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', textTransform: 'uppercase' }}>
                <Cpu size={16} /> Network Utilization
              </div>
              <span style={{ fontSize: 'var(--font-size-xxl)', fontWeight: 'var(--font-weight-bold)', fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-primary)' }}>
                64.2%
              </span>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)' }}>
                Available antenna capacity reserve for peak orbits
              </span>
            </div>
          </GlassCard>

          <GlassCard variant="default">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--color-accent-purple)', fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', textTransform: 'uppercase' }}>
                <BarChart3 size={16} /> Mean Track Horizon
              </div>
              <span style={{ fontSize: 'var(--font-size-xxl)', fontWeight: 'var(--font-weight-bold)', fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-primary)' }}>
                13.8 m
              </span>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)' }}>
                Average horizon-to-horizon tracking window
              </span>
            </div>
          </GlassCard>
        </div>
      </div>
    </section>
  );
};

export default React.memo(CoverageAnalytics);
