import React, { useMemo } from 'react';
import { HeartPulse, Database, AlertTriangle, Clock, Signal, ShieldCheck } from 'lucide-react';
import { MetricCard, MetricGrid } from '@/components/ui';
import { Sparkline } from '@/components/charts';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { useAI } from '@/contexts/AIContext';
import { useMission } from '@/contexts/MissionContext';
import { calculateNetworkStats, calculateFleetStability } from '../utils/analyticsEngine';
import { ANALYTICS_SECTION_TITLES } from '../constants';
import type { StatusType } from '@/components/ui/StatusBadge/types';

const ExecutiveKPIOverview: React.FC = () => {
  const { digitalTwin, history } = useTelemetry();
  const { intelligence } = useAI();
  const { satellites } = useMission();

  // Derived aggregate health index: weighted average of digitalTwin score minus active anomaly penalty
  const healthScore = useMemo(() => {
    const twinScore = digitalTwin?.health_score ?? 88.5;
    const anomalyCount = intelligence?.anomalies.length ?? 0;
    const anomalyPenalty = anomalyCount * 1.5;
    return parseFloat(Math.max(20, Math.min(100, twinScore - anomalyPenalty)).toFixed(1));
  }, [digitalTwin, intelligence]);

  const healthStatus: StatusType = healthScore >= 80 ? 'ONLINE' : healthScore >= 60 ? 'WARNING' : 'CRITICAL';

  const anomalyCount = intelligence?.anomalies.length ?? 0;
  const mtbaHours = useMemo(() => {
    if (!history || history.length === 0) return '168.0';
    return anomalyCount > 0 ? (168 / anomalyCount).toFixed(1) : '720.0';
  }, [history, anomalyCount]);

  const netStats = useMemo(() => calculateNetworkStats(history), [history]);
  const fleetStability = useMemo(() => calculateFleetStability(satellites), [satellites]);

  const healthSparkline = useMemo(() => {
    if (!history || history.length === 0) return [85, 87, 86, 88, 89, healthScore];
    return history.map((pt) => pt.battery * 0.5 + pt.signal_strength * 0.5);
  }, [history, healthScore]);

  return (
    <section className="an-section" aria-label={ANALYTICS_SECTION_TITLES.kpi}>
      <div className="an-section-header">
        <span className="section-icon">
          <HeartPulse size={18} />
        </span>
        <h2>{ANALYTICS_SECTION_TITLES.kpi}</h2>
        <span className="an-scope-chip">FLEET & SATELLITE AGGREGATE</span>
      </div>

      <MetricGrid>
        <MetricCard
          icon={<HeartPulse size={20} />}
          label="Mission Health Index"
          value={healthScore}
          unit="%"
          status={healthStatus}
          trend="up"
          decimals={1}
          sparkline={
            healthSparkline.length > 2 ? (
              <Sparkline data={healthSparkline} color="var(--color-accent-green)" />
            ) : undefined
          }
        />

        <MetricCard
          icon={<Database size={20} />}
          label="Total Downlink Volume"
          value={netStats.totalVolumeTB}
          unit="TB"
          status="ONLINE"
          trend="up"
          decimals={1}
        />

        <MetricCard
          icon={<AlertTriangle size={20} />}
          label="Anomaly Frequency Rate"
          value={anomalyCount}
          unit="events/24h"
          status={anomalyCount > 2 ? 'WARNING' : 'ONLINE'}
          trend={anomalyCount > 0 ? 'up' : 'stable'}
          decimals={0}
        />

        <MetricCard
          icon={<Clock size={20} />}
          label="Mean Time Between Anomalies"
          value={parseFloat(mtbaHours)}
          unit="hrs (MTBA)"
          status={parseFloat(mtbaHours) < 48 ? 'WARNING' : 'ONLINE'}
          trend="stable"
          decimals={1}
        />

        <MetricCard
          icon={<Signal size={20} />}
          label="RF Link Reliability Score"
          value={netStats.rfReliabilityPercent}
          unit="%"
          status="ONLINE"
          trend="up"
          decimals={1}
        />

        <MetricCard
          icon={<ShieldCheck size={20} />}
          label="Predictive Fleet Stability"
          value={fleetStability}
          unit="%"
          status="ONLINE"
          trend="stable"
          decimals={1}
        />
      </MetricGrid>
    </section>
  );
};

export default React.memo(ExecutiveKPIOverview);
