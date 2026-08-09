import React, { useMemo } from 'react';
import { History, Activity } from 'lucide-react';
import { Timeline, EmptyState } from '@/components/ui';
import type { TimelineEvent } from '@/components/ui/Timeline/types';
import { useMission } from '@/contexts/MissionContext';
import { useAlerts } from '@/contexts/AlertContext';
import { GS_SECTION_TITLES } from '../constants';
import type { StatusType } from '@/components/ui/StatusBadge/types';

const ContactTimeline: React.FC = () => {
  const { events: missionEvents } = useMission();
  const { alerts } = useAlerts();

  const timelineItems: TimelineEvent[] = useMemo(() => {
    const items: TimelineEvent[] = [];

    // Map ground events
    missionEvents.forEach((evt) => {
      if (evt.source === 'GROUND' || evt.source === 'COMMS' || evt.source === 'PAYLOAD') {
        let status: StatusType = 'INFO';
        if (evt.type === 'critical') status = 'CRITICAL';
        else if (evt.type === 'warning') status = 'WARNING';
        else if (evt.type === 'success') status = 'SUCCESS';

        items.push({
          id: `evt-${evt.id}`,
          timestamp: new Date(evt.timestamp).toLocaleTimeString([], { hour12: false }),
          title: `Ground Contact: ${evt.message}`,
          description: `Tracking Station Event · Source Subsystem: ${evt.source}`,
          status,
        });
      }
    });

    // Inject alert history items related to ground/comm
    alerts.forEach((alt) => {
      if (alt.category === 'COMM' || alt.category === 'SYSTEM') {
        let status: StatusType = 'INFO';
        if (alt.severity === 'CRITICAL') status = 'CRITICAL';
        else if (alt.severity === 'WARNING') status = 'WARNING';
        else if (alt.severity === 'SUCCESS') status = 'SUCCESS';

        items.push({
          id: `alt-${alt.id}`,
          timestamp: new Date(alt.timestamp).toLocaleTimeString([], { hour12: false }),
          title: `[Network Alert] ${alt.message}`,
          description: `Category: ${alt.category} · Source: ${alt.source}`,
          status,
        });
      }
    });

    // Add scheduled upcoming contact placeholder event
    items.unshift({
      id: 'upcoming-contact-1',
      timestamp: 'IN +18 MIN',
      title: 'Scheduled AOS: HOU-01 (Houston) <-> OPS-SAT-1',
      description: 'Incoming X-Band Payload Downlink Pass (Max Elev: 68°)',
      status: 'ONLINE',
    });

    return items.slice(0, 8);
  }, [missionEvents, alerts]);

  if (timelineItems.length === 0) {
    return (
      <section className="gs-section" aria-label={GS_SECTION_TITLES.timeline}>
        <div className="gs-section-header">
          <span className="section-icon">
            <History size={18} />
          </span>
          <h2>{GS_SECTION_TITLES.timeline}</h2>
        </div>

        <EmptyState
          icon={<Activity size={40} />}
          title="No Contact Operations Logged"
          description="Timeline will populate as ground passes, downlinks, and RF events occur."
        />
      </section>
    );
  }

  return (
    <section className="gs-section" aria-label={GS_SECTION_TITLES.timeline}>
      <div className="gs-section-header">
        <span className="section-icon">
          <History size={18} />
        </span>
        <h2>{GS_SECTION_TITLES.timeline}</h2>
      </div>

      <Timeline events={timelineItems} />
    </section>
  );
};

export default React.memo(ContactTimeline);
