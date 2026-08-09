import React, { useMemo } from 'react';
import { HeartPulse, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';
import { MetricCard, MetricGrid } from '@/components/ui';
import { Sparkline } from '@/components/charts';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { useAI } from '@/contexts/AIContext';
import { DT_SECTION_TITLES } from '../constants';
import type { StatusType } from '@/components/ui/StatusBadge/types';

const MissionOverview: React.FC = () => {
  const { digitalTwin, history } = useTelemetry();
  const { intelligence } = useAI();

  const isLoading = !digitalTwin;

  // Derive health history sparkline data
  const healthSparkline = useMemo(() => {
    if (!history || history.length === 0) return [];
    return history.map((pt) => {
      // Calculate historical health score approximation for sparkline
      const score = (
        (pt.battery / 100) * 30 +
        (pt.signal_strength / 100) * 25 +
        (1 - Math.abs(pt.temperature - 22) / 50) * 25 +
        20
      );
      return Math.max(0, Math.min(100, score));
    });
  }, [history]);

  // Derive Remaining Useful Life (RUL) in hours from battery prediction
  const rulHours = useMemo(() => {
    if (!intelligence || intelligence.predictions.length === 0) return 8760; // 1 year default
    const batPred = intelligence.predictions.find((p) => p.metric === 'battery');
    if (batPred && batPred.predictionHorizonSeconds) {
      return parseFloat((batPred.predictionHorizonSeconds / 3600).toFixed(1));
    }
    return 720; // 30 days default
  }, [intelligence]);

  // Derive Mission Risk Score (0-100%)
  const riskScore = useMemo(() => {
    if (!intelligence) return 12;
    const stability = intelligence.healthScore.factors.stability;
    const anomalyPenalty = intelligence.anomalies.length * 15;
    const risk = Math.max(0, Math.min(100, (1 - stability) * 100 + anomalyPenalty));
    return parseFloat(risk.toFixed(1));
  }, [intelligence]);

  // Status mappings
  const healthStatus: StatusType = useMemo(() => {
    if (!digitalTwin) return 'CONNECTING';
    if (digitalTwin.operational_status === 'NOMINAL') return 'ONLINE';
    if (digitalTwin.operational_status === 'DRIFTING') return 'WARNING';
    return 'CRITICAL';
  }, [digitalTwin]);

  const riskStatus: StatusType = useMemo(() => {
    if (riskScore < 20) return 'ONLINE';
    if (riskScore < 50) return 'WARNING';
    return 'CRITICAL';
  }, [riskScore]);

  return (
    <section className="dt-section" aria-label={DT_SECTION_TITLES.missionOverview}>
      <div className="dt-section-header">
        <span className="section-icon">
          <HeartPulse size={18} />
        </span>
        <h2>{DT_SECTION_TITLES.missionOverview}</h2>
      </div>

      <MetricGrid>
        <MetricCard
          icon={<HeartPulse size={20} />}
          label="Overall Health Score"
          value={digitalTwin?.health_score ?? 0}
          unit="%"
          status={healthStatus}
          trend={healthSparkline.length > 1 && healthSparkline[healthSparkline.length - 1]! >= healthSparkline[healthSparkline.length - 2]! ? 'up' : 'down'}
          decimals={1}
          loading={isLoading}
          sparkline={
            healthSparkline.length > 2 ? (
              <Sparkline data={healthSparkline} color="var(--color-accent-green)" />
            ) : undefined
          }
        />

        <MetricCard
          icon={<Clock size={20} />}
          label="Remaining Useful Life"
          value={rulHours}
          unit="hrs (est)"
          status={rulHours > 168 ? 'ONLINE' : rulHours > 48 ? 'WARNING' : 'CRITICAL'}
          trend="none"
          decimals={1}
          loading={isLoading}
        />

        <MetricCard
          icon={<AlertTriangle size={20} />}
          label="Mission Risk Score"
          value={riskScore}
          unit="%"
          status={riskStatus}
          trend={riskScore > 30 ? 'up-bad' : 'none'}
          decimals={1}
          loading={isLoading}
        />

        <MetricCard
          icon={<ShieldCheck size={20} />}
          label="Operational Status"
          value={digitalTwin?.health_score ?? 0}
          unit="%"
          status={healthStatus}
          trend="none"
          decimals={0}
          loading={isLoading}
        />
      </MetricGrid>
    </section>
  );
};

export default React.memo(MissionOverview);
