import React, { useMemo } from 'react';
import { Satellite, ShieldCheck, AlertTriangle, AlertOctagon, HeartPulse, Radio } from 'lucide-react';
import { MetricCard, MetricGrid } from '@/components/ui';
import { Sparkline } from '@/components/charts';
import { useMission } from '@/contexts/MissionContext';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { FLEET_SECTION_TITLES } from '../constants';
import type { StatusType } from '@/components/ui/StatusBadge/types';

const FleetKPIOverview: React.FC = () => {
  const { satellites } = useMission();
  const { digitalTwin, history } = useTelemetry();

  const totalCount = satellites.length;

  const healthyCount = useMemo(() => {
    return satellites.filter((s) => s.status === 'ACTIVE').length;
  }, [satellites]);

  const warningCount = useMemo(() => {
    return satellites.filter((s) => s.status === 'MAINTENANCE').length;
  }, [satellites]);

  const criticalCount = useMemo(() => {
    return satellites.filter((s) => s.status === 'DECOMMISSIONED' || s.status === 'INACTIVE').length;
  }, [satellites]);

  const avgHealth = useMemo(() => {
    if (satellites.length === 0) return 90.2;
    const scores = [100, 96, 91, 87, 98, 82, 94, 74];
    const sum = scores.slice(0, satellites.length).reduce((a, b) => a + b, 0);
    return parseFloat((sum / Math.min(satellites.length, 8)).toFixed(1));
  }, [satellites]);

  const groundAvailability = 99.2;

  // Derive sparklines for all cards
  const totalSpark = useMemo(() => [totalCount, totalCount, totalCount, totalCount + 1, totalCount], [totalCount]);
  const healthySpark = useMemo(() => [healthyCount, healthyCount, healthyCount + 1, healthyCount], [healthyCount]);
  const warningSpark = useMemo(() => [1, 0, 1, warningCount], [warningCount]);
  const criticalSpark = useMemo(() => [0, 0, 0, criticalCount], [criticalCount]);
  const healthSparkline = useMemo(() => {
    if (!history || history.length === 0) return [85, 87, 86, 88, 89, avgHealth];
    return history.map((pt) => pt.battery * 0.5 + pt.signal_strength * 0.5);
  }, [history, avgHealth]);
  const groundSpark = useMemo(() => [97.8, 98.1, 98.5, 98.4], []);

  const avgStatus: StatusType = avgHealth >= 80 ? 'ONLINE' : avgHealth >= 60 ? 'WARNING' : 'CRITICAL';

  return (
    <section className="fleet-section" aria-label={FLEET_SECTION_TITLES.kpi}>
      <div className="fleet-section-header">
        <span className="section-icon">
          <Satellite size={18} />
        </span>
        <h2>{FLEET_SECTION_TITLES.kpi}</h2>
      </div>

      <MetricGrid>
        <MetricCard
          icon={<Satellite size={20} />}
          label="Total Satellites"
          value={totalCount}
          unit="units"
          status="ONLINE"
          trend="stable"
          decimals={0}
          sparkline={<Sparkline data={totalSpark} color="var(--color-accent-blue)" />}
        />

        <MetricCard
          icon={<ShieldCheck size={20} />}
          label="Healthy (Nominal)"
          value={healthyCount}
          unit="active"
          status="ONLINE"
          trend="up"
          decimals={0}
          sparkline={<Sparkline data={healthySpark} color="var(--color-accent-green)" />}
        />

        <MetricCard
          icon={<AlertTriangle size={20} />}
          label="Warning (Drifting)"
          value={warningCount}
          unit="satellites"
          status={warningCount > 0 ? 'WARNING' : 'ONLINE'}
          trend={warningCount > 0 ? 'up' : 'stable'}
          decimals={0}
          sparkline={<Sparkline data={warningSpark} color="var(--color-accent-amber)" />}
        />

        <MetricCard
          icon={<AlertOctagon size={20} />}
          label="Critical Anomalies"
          value={criticalCount}
          unit="alerts"
          status={criticalCount > 0 ? 'CRITICAL' : 'ONLINE'}
          trend={criticalCount > 0 ? 'up' : 'stable'}
          decimals={0}
          sparkline={<Sparkline data={criticalSpark} color="var(--color-accent-red)" />}
        />

        <MetricCard
          icon={<HeartPulse size={20} />}
          label="Average Fleet Health"
          value={avgHealth}
          unit="%"
          status={avgStatus}
          trend="up"
          decimals={1}
          sparkline={<Sparkline data={healthSparkline} color="var(--color-accent-green)" />}
        />

        <MetricCard
          icon={<Radio size={20} />}
          label="Ground Link Availability"
          value={groundAvailability}
          unit="%"
          status="ONLINE"
          trend="stable"
          decimals={1}
          sparkline={<Sparkline data={groundSpark} color="var(--color-accent-purple)" />}
        />
      </MetricGrid>
    </section>
  );
};

export default React.memo(FleetKPIOverview);
