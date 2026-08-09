import React, { useMemo } from 'react';
import { Clock, CheckCircle, Info, AlertTriangle, XCircle } from 'lucide-react';
import { Timeline, GlassCard, EmptyState } from '@/components/ui';
import { useMission } from '@/contexts/MissionContext';
import type { TimelineEvent } from '@/components/ui/Timeline/types';
import type { StatusType } from '@/components/ui/StatusBadge/types';
import { SECTION_TITLES, TIMELINE_SEVERITY_MAP, PLACEHOLDER_TEXT } from '../constants';

/**
 * MissionTimeline
 *
 * "What has happened recently?"
 * Displays chronological mission events with severity visualization.
 * Maps event types to StatusBadge-compatible severity indicators.
 */

const EVENT_ICONS: Record<string, React.ReactNode> = {
  info: <Info size={14} />,
  success: <CheckCircle size={14} />,
  warning: <AlertTriangle size={14} />,
  critical: <XCircle size={14} />,
};

function formatEventTimestamp(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
}

const MissionTimeline: React.FC = () => {
  const { events } = useMission();

  const timelineEvents: TimelineEvent[] = useMemo(() => {
    return events.map((event) => {
      const severityMapping = TIMELINE_SEVERITY_MAP[event.type];
      const status: StatusType = severityMapping?.status ?? 'INFO';

      return {
        id: event.id,
        timestamp: formatEventTimestamp(event.timestamp),
        title: event.message,
        description: `Source: ${event.source}`,
        status,
        icon: EVENT_ICONS[event.type] ?? <Info size={14} />,
      };
    });
  }, [events]);

  if (timelineEvents.length === 0) {
    return (
      <section
        className="telemetry-section"
        aria-label={SECTION_TITLES.missionTimeline}
      >
        <div className="telemetry-section-header">
          <span className="section-icon">
            <Clock size={18} />
          </span>
          <h2>{SECTION_TITLES.missionTimeline}</h2>
        </div>
        <EmptyState
          icon={<Clock size={32} />}
          title={PLACEHOLDER_TEXT.emptyTimeline}
          description="Events will appear here as the mission progresses."
        />
      </section>
    );
  }

  return (
    <section
      className="telemetry-section"
      aria-label={SECTION_TITLES.missionTimeline}
    >
      <div className="telemetry-section-header">
        <span className="section-icon">
          <Clock size={18} />
        </span>
        <h2>{SECTION_TITLES.missionTimeline}</h2>
      </div>
      <GlassCard variant="default">
        <Timeline events={timelineEvents} />
      </GlassCard>
    </section>
  );
};

export default React.memo(MissionTimeline);
