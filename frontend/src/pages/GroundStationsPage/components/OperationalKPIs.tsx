import React, { useMemo } from 'react';
import { Radio, ShieldCheck, AlertTriangle, Activity, Signal, Globe, Calendar } from 'lucide-react';
import { MetricCard, MetricGrid } from '@/components/ui';
import { Sparkline } from '@/components/charts';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { GS_SECTION_TITLES } from '../constants';
import type { GroundStation } from '@/types';

interface OperationalKPIsProps {
  stations: GroundStation[];
}

const OperationalKPIs: React.FC<OperationalKPIsProps> = ({ stations }) => {
  const { history } = useTelemetry();

  const totalCount = stations.length;
  const onlineCount = useMemo(() => stations.filter((s) => s.status === 'ACTIVE').length, [stations]);
  const offlineCount = totalCount - onlineCount;

  const activeContacts = Math.max(1, onlineCount);
  const avgSignalQuality = 88.5;
  const coveragePercent = 94.2;
  const scheduledPasses = 14;

  const signalSparkline = useMemo(() => {
    if (!history || history.length === 0) return [82, 85, 84, 88, 89, avgSignalQuality];
    return history.map((pt) => pt.signal_strength);
  }, [history, avgSignalQuality]);

  return (
    <section className="gs-section" aria-label={GS_SECTION_TITLES.kpi}>
      <div className="gs-section-header">
        <span className="section-icon">
          <Radio size={18} />
        </span>
        <h2>{GS_SECTION_TITLES.kpi}</h2>
      </div>

      <MetricGrid>
        <MetricCard
          icon={<Radio size={20} />}
          label="Total Ground Stations"
          value={totalCount}
          unit="nodes"
          status="ONLINE"
          trend="stable"
          decimals={0}
        />

        <MetricCard
          icon={<ShieldCheck size={20} />}
          label="Online Stations"
          value={onlineCount}
          unit="active"
          status="ONLINE"
          trend="up"
          decimals={0}
        />

        <MetricCard
          icon={<AlertTriangle size={20} />}
          label="Offline / Maintenance"
          value={offlineCount}
          unit="stations"
          status={offlineCount > 0 ? 'WARNING' : 'ONLINE'}
          trend={offlineCount > 0 ? 'up' : 'stable'}
          decimals={0}
        />

        <MetricCard
          icon={<Activity size={20} />}
          label="Active Radio Links"
          value={activeContacts}
          unit="sessions"
          status="ONLINE"
          trend="stable"
          decimals={0}
        />

        <MetricCard
          icon={<Signal size={20} />}
          label="Average Signal Quality"
          value={avgSignalQuality}
          unit="dBm"
          status="ONLINE"
          trend="up"
          decimals={1}
          sparkline={
            signalSparkline.length > 2 ? (
              <Sparkline data={signalSparkline} color="var(--color-accent-blue)" />
            ) : undefined
          }
        />

        <MetricCard
          icon={<Globe size={20} />}
          label="Global Coverage Envelope"
          value={coveragePercent}
          unit="%"
          status="ONLINE"
          trend="stable"
          decimals={1}
        />

        <MetricCard
          icon={<Calendar size={20} />}
          label="Scheduled Passes Today"
          value={scheduledPasses}
          unit="passes"
          status="ONLINE"
          trend="up"
          decimals={0}
        />
      </MetricGrid>
    </section>
  );
};

export default React.memo(OperationalKPIs);
