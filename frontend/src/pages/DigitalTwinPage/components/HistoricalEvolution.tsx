import React, { useMemo } from 'react';
import { History, Activity } from 'lucide-react';
import { Timeline, EmptyState } from '@/components/ui';
import type { TimelineEvent } from '@/components/ui/Timeline/types';
import { useMission } from '@/contexts/MissionContext';
import { useAlerts } from '@/contexts/AlertContext';
import { DT_SECTION_TITLES, DT_PLACEHOLDERS, EVENT_CATEGORIES } from '../constants';
import type { StatusType } from '@/components/ui/StatusBadge/types';

function alertSeverityToStatus(sev: string): StatusType {
  switch (sev) {
    case 'CRITICAL': return 'CRITICAL';
    case 'WARNING': return 'WARNING';
    case 'SUCCESS': return 'SUCCESS';
    default: return 'INFO';
  }
}

const HistoricalEvolution: React.FC = () => {
  const { events: missionEvents } = useMission();
  const { alerts } = useAlerts();

  // Combine and categorize events
  const timelineItems: TimelineEvent[] = useMemo(() => {
    const combined: TimelineEvent[] = [];

    // Map mission events
    missionEvents.forEach((evt) => {
      let catKey = 'GROUND_PASS';
      if (evt.source === 'EPS') catKey = 'HEALTH_CHANGE';
      else if (evt.source === 'TCS') catKey = 'ANOMALY';
      else if (evt.source === 'GNC') catKey = 'MANEUVER';
      else if (evt.source === 'ADCS' || evt.source === 'MECH') catKey = 'MAINTENANCE';
      else if (evt.source === 'PAYLOAD') catKey = 'DATA_TRANSFER';

      const config = EVENT_CATEGORIES[catKey] ?? EVENT_CATEGORIES.GROUND_PASS!;

      let status: StatusType = config.defaultStatus;
      if (evt.type === 'critical') status = 'CRITICAL';
      else if (evt.type === 'warning') status = 'WARNING';
      else if (evt.type === 'success') status = 'SUCCESS';

      combined.push({
        id: `evt-${evt.id}`,
        timestamp: new Date(evt.timestamp).toLocaleTimeString([], { hour12: false }),
        title: `${config.label} (${evt.source})`,
        description: evt.message,
        status,
        icon: config.icon,
      });
    });

    // Inject alert history items
    alerts.slice(0, 5).forEach((alt) => {
      let catKey = 'ANOMALY';
      if (alt.category === 'POWER' || alt.category === 'DIGITAL_TWIN') catKey = 'HEALTH_CHANGE';
      else if (alt.category === 'SYSTEM') catKey = 'RECOVERY';

      const config = EVENT_CATEGORIES[catKey] ?? EVENT_CATEGORIES.ANOMALY!;

      combined.push({
        id: `alt-${alt.id}`,
        timestamp: new Date(alt.timestamp).toLocaleTimeString([], { hour12: false }),
        title: `${config.label} [Alert]`,
        description: alt.message,
        status: alertSeverityToStatus(alt.severity),
        icon: config.icon,
      });
    });

    return combined.slice(0, 10);
  }, [missionEvents, alerts]);

  if (timelineItems.length === 0) {
    return (
      <section className="dt-section" aria-label={DT_SECTION_TITLES.historicalEvolution}>
        <div className="dt-section-header">
          <span className="section-icon">
            <History size={18} />
          </span>
          <h2>{DT_SECTION_TITLES.historicalEvolution}</h2>
        </div>

        <EmptyState
          icon={<Activity size={40} />}
          title="No Historical Events"
          description={DT_PLACEHOLDERS.noTimeline}
        />
      </section>
    );
  }

  return (
    <section className="dt-section" aria-label={DT_SECTION_TITLES.historicalEvolution}>
      <div className="dt-section-header">
        <span className="section-icon">
          <History size={18} />
        </span>
        <h2>{DT_SECTION_TITLES.historicalEvolution}</h2>
      </div>

      <Timeline events={timelineItems} />
    </section>
  );
};

export default React.memo(HistoricalEvolution);
