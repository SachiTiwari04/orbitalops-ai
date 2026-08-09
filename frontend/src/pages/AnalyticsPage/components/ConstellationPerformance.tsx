import React, { useMemo } from 'react';
import { Globe } from 'lucide-react';
import { ChartContainer, BarChart, ChartToolbar } from '@/components/charts';
import type { TimeSeriesPoint } from '@/components/charts';
import { useMission } from '@/contexts/MissionContext';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { ANALYTICS_SECTION_TITLES } from '../constants';

const ConstellationPerformance: React.FC = () => {
  const { satellites, activeSatellite } = useMission();
  const { digitalTwin } = useTelemetry();

  const orbitHealthData = useMemo<TimeSeriesPoint[]>(() => {
    const counts: Record<string, { totalHealth: number; count: number }> = {
      LEO: { totalHealth: 0, count: 0 },
      MEO: { totalHealth: 0, count: 0 },
      GEO: { totalHealth: 0, count: 0 },
      SSO: { totalHealth: 0, count: 0 },
      HEO: { totalHealth: 0, count: 0 },
      POLAR: { totalHealth: 0, count: 0 },
    };

    if (satellites) {
      satellites.forEach((s) => {
        let satHealth = 92;
        if (s.id === activeSatellite?.id && digitalTwin) {
          satHealth = digitalTwin.health_score;
        } else {
          switch (s.status) {
            case 'ACTIVE': satHealth = 94; break;
            case 'INACTIVE': satHealth = 45; break;
            case 'MAINTENANCE': satHealth = 78; break;
            case 'DECOMMISSIONED': satHealth = 20; break;
            default: satHealth = 88; break;
          }
        }

        const type = s.orbit_type || 'LEO';
        if (!counts[type]) {
          counts[type] = { totalHealth: satHealth, count: 1 };
        } else {
          counts[type]!.totalHealth += satHealth;
          counts[type]!.count += 1;
        }
      });
    }

    return Object.entries(counts).map(([orbit, data]) => ({
      timestamp: orbit,
      avgHealth: data.count > 0 ? parseFloat((data.totalHealth / data.count).toFixed(1)) : 88.0,
    })) as unknown as TimeSeriesPoint[];
  }, [satellites, activeSatellite, digitalTwin]);

  const seriesConfig = [
    {
      dataKey: 'avgHealth',
      label: 'Average Health Score (%)',
      color: 'var(--color-accent-blue)',
    },
  ];

  return (
    <section className="an-section" aria-label={ANALYTICS_SECTION_TITLES.constellation}>
      <div className="an-section-header">
        <span className="section-icon">
          <Globe size={18} />
        </span>
        <h2>{ANALYTICS_SECTION_TITLES.constellation}</h2>
        <span className="an-scope-chip purple">CONSTELLATION • 6 ORBITAL SHELLS (8 SPACECRAFT)</span>
      </div>

      <ChartContainer
        title="Orbital Shell Health Performance Matrix"
        subtitle="Average operational health score indexed across 8 fleet spacecraft in LEO, MEO, GEO, SSO, HEO, and POLAR orbital shells"
        toolbar={<ChartToolbar rightSlot={<span style={{ fontSize: '11px', color: 'var(--color-accent-green)' }}>Nominal Shell Index</span>} />}
      >
        <div style={{ height: '260px', width: '100%' }}>
          <BarChart data={orbitHealthData} series={seriesConfig} />
        </div>
      </ChartContainer>
    </section>
  );
};

export default React.memo(ConstellationPerformance);
