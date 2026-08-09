import React, { useMemo } from 'react';
import { History, Activity } from 'lucide-react';
import { Timeline, EmptyState } from '@/components/ui';
import type { TimelineEvent } from '@/components/ui/Timeline/types';
import { useMission } from '@/contexts/MissionContext';
import { useAlerts } from '@/contexts/AlertContext';
import { useAI } from '@/contexts/AIContext';
import { ANALYTICS_SECTION_TITLES } from '../constants';
import type { TimeRangePreset } from '../types';
import type { StatusType } from '@/components/ui/StatusBadge/types';

interface UnifiedEventTimelineProps {
  timeRange: TimeRangePreset;
}

const UnifiedEventTimeline: React.FC<UnifiedEventTimelineProps> = ({ timeRange }) => {
  const { events: missionEvents } = useMission();
  const { alerts } = useAlerts();
  const { intelligence } = useAI();

  const timelineItems: TimelineEvent[] = useMemo(() => {
    const items: TimelineEvent[] = [];

    // Map mission events
    missionEvents.forEach((evt) => {
      let status: StatusType = 'INFO';
      if (evt.type === 'critical') status = 'CRITICAL';
      else if (evt.type === 'warning') status = 'WARNING';
      else if (evt.type === 'success') status = 'SUCCESS';

      items.push({
        id: `evt-${evt.id}`,
        timestamp: new Date(evt.timestamp).toLocaleTimeString([], { hour12: false }),
        title: `[${evt.source}] ${evt.message}`,
        description: `Telemetry Event Logged · Timeframe Horizon: ${timeRange}`,
        status,
      });
    });

    // Map AI anomalies
    if (intelligence?.anomalies) {
      intelligence.anomalies.forEach((anom) => {
        let status: StatusType = 'WARNING';
        if (anom.severity === 'CRITICAL') status = 'CRITICAL';

        items.push({
          id: `anom-${anom.id}`,
          timestamp: new Date(anom.timestamp).toLocaleTimeString([], { hour12: false }),
          title: `[AI Anomaly] ${anom.metric} (${anom.severity})`,
          description: `${anom.description} · Confidence: ${(anom.confidence * 100).toFixed(0)}%`,
          status,
        });
      });
    }

    // Map system alerts
    alerts.forEach((alt) => {
      let status: StatusType = 'INFO';
      if (alt.severity === 'CRITICAL') status = 'CRITICAL';
      else if (alt.severity === 'WARNING') status = 'WARNING';
      else if (alt.severity === 'SUCCESS') status = 'SUCCESS';

      items.push({
        id: `alt-${alt.id}`,
        timestamp: new Date(alt.timestamp).toLocaleTimeString([], { hour12: false }),
        title: `[Alert] ${alt.message}`,
        description: `Source: ${alt.source} · Category: ${alt.category}`,
        status,
      });
    });

    return items.slice(0, 10);
  }, [missionEvents, intelligence, alerts, timeRange]);

  if (timelineItems.length === 0) {
    return (
      <section className="an-section" aria-label={ANALYTICS_SECTION_TITLES.timeline}>
        <div className="an-section-header">
          <span className="section-icon">
            <History size={18} />
          </span>
          <h2>{ANALYTICS_SECTION_TITLES.timeline}</h2>
        </div>

        <EmptyState
          icon={<Activity size={40} />}
          title="No Analytics Events Logged"
          description="Timeline will populate as historical events and telemetry anomalies occur."
        />
      </section>
    );
  }

  return (
    <section className="an-section" aria-label={ANALYTICS_SECTION_TITLES.timeline}>
      <div className="an-section-header">
        <span className="section-icon">
          <History size={18} />
        </span>
        <h2>{ANALYTICS_SECTION_TITLES.timeline}</h2>
        <span className="an-scope-chip">MISSION HISTORY • LOGS & ALERTS</span>
      </div>

      <Timeline events={timelineItems} />
    </section>
  );
};

export default React.memo(UnifiedEventTimeline);
