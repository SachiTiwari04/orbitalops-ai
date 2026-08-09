import React from 'react';
import type { TimelineProps } from './types';
import './Timeline.css';

/**
 * Timeline
 * 
 * Purpose:
 * Chronological display of events or logs.
 */
export const Timeline: React.FC<TimelineProps> = ({
  events,
  className = '',
}) => {
  return (
    <div className={`timeline ${className}`}>
      {events.map((event) => {
        const normalizedStatus = event.status ? event.status.toLowerCase().replace(' ', '-') : 'default';
        return (
          <div key={event.id} className={`timeline-event status-${normalizedStatus}`}>
            <div className="timeline-marker">
              {event.icon || <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'currentColor' }} />}
            </div>
            <div className="timeline-content">
              <div className="timeline-header">
                <h4 className="timeline-title">{event.title}</h4>
                <span className="timeline-time">{event.timestamp}</span>
              </div>
              {event.description && (
                <p className="timeline-description">{event.description}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default React.memo(Timeline);
