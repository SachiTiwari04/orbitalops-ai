import React, { useState, useMemo } from 'react';
import { 
  History, 
  Activity, 
  Satellite, 
  Radio, 
  Zap, 
  Shield, 
  Cpu, 
  AlertTriangle, 
  AlertOctagon, 
  CheckCircle2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { EmptyState } from '@/components/ui';
import { useMission } from '@/contexts/MissionContext';
import { useAlerts } from '@/contexts/AlertContext';
import { FLEET_SECTION_TITLES } from '../constants';

interface RichTimelineEvent {
  id: string;
  timestamp: string;
  subsystem: string;
  title: string;
  description: string;
  relatedSatellite: string;
  recommendation: string;
  severity: 'CRITICAL' | 'WARNING' | 'SUCCESS' | 'INFO';
}

const getSubsystemIcon = (subsystem: string, severity: string) => {
  const sub = subsystem.toUpperCase();
  if (severity === 'CRITICAL') return <AlertOctagon size={14} color="var(--color-accent-red)" />;
  if (severity === 'WARNING') return <AlertTriangle size={14} color="var(--color-accent-amber)" />;
  if (sub.includes('COMMS') || sub.includes('GROUND')) return <Radio size={14} color="var(--color-accent-blue)" />;
  if (sub.includes('EPS') || sub.includes('POWER')) return <Zap size={14} color="var(--color-accent-amber)" />;
  if (sub.includes('ADCS') || sub.includes('GNC')) return <Satellite size={14} color="var(--color-accent-cyan)" />;
  if (sub.includes('TCS') || sub.includes('THERMAL')) return <Activity size={14} color="var(--color-accent-blue)" />;
  if (sub.includes('AI') || sub.includes('DIGITAL')) return <Cpu size={14} color="var(--color-accent-purple)" />;
  return <Shield size={14} color="var(--color-accent-green)" />;
};

const FleetMissionTimeline: React.FC = () => {
  const { events: missionEvents, satellites } = useMission();
  const { alerts } = useAlerts();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const timelineItems: RichTimelineEvent[] = useMemo(() => {
    const items: RichTimelineEvent[] = [];

    // Map mission events
    missionEvents.forEach((evt) => {
      let severity: 'CRITICAL' | 'WARNING' | 'SUCCESS' | 'INFO' = 'INFO';
      if (evt.type === 'critical') severity = 'CRITICAL';
      else if (evt.type === 'warning') severity = 'WARNING';
      else if (evt.type === 'success') severity = 'SUCCESS';

      const satName = satellites[0]?.name || 'OPS-SAT-1';

      items.push({
        id: `evt-${evt.id}`,
        timestamp: new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        subsystem: evt.source || 'FLEET OPS',
        title: evt.message,
        description: `Operational maneuver event recorded for constellation unit. Subsystem telemetry parameters operating nominal.`,
        relatedSatellite: satName,
        recommendation: severity === 'CRITICAL' 
          ? 'Initiate emergency telemetry diagnostic and re-orient solar array.' 
          : severity === 'WARNING' 
          ? 'Monitor telemetry drift during next Svalbard GS-3 pass.' 
          : 'Maintain automated nominal tracking cadence.',
        severity,
      });
    });

    // Merge system alerts
    alerts.forEach((alt) => {
      let severity: 'CRITICAL' | 'WARNING' | 'SUCCESS' | 'INFO' = 'INFO';
      if (alt.severity === 'CRITICAL') severity = 'CRITICAL';
      else if (alt.severity === 'WARNING') severity = 'WARNING';
      else if (alt.severity === 'SUCCESS') severity = 'SUCCESS';

      items.push({
        id: `alt-${alt.id}`,
        timestamp: new Date(alt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        subsystem: alt.category || alt.source || 'SYSTEM',
        title: alt.message,
        description: `Automated alert triggered from telemetry monitor. Category: ${alt.category || 'Subsystem'}.`,
        relatedSatellite: 'OPS-SAT-1 (Primary)',
        recommendation: severity === 'CRITICAL' 
          ? 'Execute priority operator intervention protocol.' 
          : 'Verify telemetry parameters in Live Telemetry panel.',
        severity,
      });
    });

    // Seed default rich events if list is short
    // Seed default multi-satellite events covering the constellation
    const now = Date.now();
    const defaults: RichTimelineEvent[] = [
      {
        id: 'rt-1',
        timestamp: new Date(now - 1000 * 60 * 3).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        subsystem: 'GROUND',
        title: 'Svalbard SVB-01 Handover Lock',
        description: 'Tracking handover from Houston HOU-01 to Svalbard SVB-01 completed at 10 deg elevation.',
        relatedSatellite: satellites[1]?.name || 'OPS-SAT-2',
        recommendation: 'Downlink cadence locked. Continue polar orbit payload data retrieval.',
        severity: 'SUCCESS',
      },
      {
        id: 'rt-2',
        timestamp: new Date(now - 1000 * 60 * 12).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        subsystem: 'ADCS',
        title: 'Reaction Wheel #3 Desaturation Complete',
        description: 'Momentum dumping maneuver executed via magnetic torquers for maritime tracking payload.',
        relatedSatellite: satellites[2]?.name || 'OPS-SAT-3',
        recommendation: 'Attitude control stability confirmed. Re-verify fine sun sensor lock.',
        severity: 'SUCCESS',
      },
      {
        id: 'rt-3',
        timestamp: new Date(now - 1000 * 60 * 25).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        subsystem: 'EPS',
        title: 'GEO Solar Panel Charge Transient Warning',
        description: 'High-bandwidth Ku/Ka relay battery charge rate dropped below nominal during solar eclipse.',
        relatedSatellite: satellites[3]?.name || 'OPS-SAT-4',
        recommendation: 'Reduce secondary transponder power until array exits Earth shadow.',
        severity: 'WARNING',
      },
      {
        id: 'rt-4',
        timestamp: new Date(now - 1000 * 60 * 42).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        subsystem: 'NAV',
        title: 'MEO Precise Positioning Calibration Complete',
        description: 'Tri-band GNSS navigation payload clock synchronization verified within 0.2 nanoseconds.',
        relatedSatellite: satellites[4]?.name || 'OPS-SAT-5',
        recommendation: 'Navigation ephemeris baseline confirmed nominal.',
        severity: 'SUCCESS',
      },
      {
        id: 'rt-5',
        timestamp: new Date(now - 1000 * 60 * 58).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        subsystem: 'TCS',
        title: 'Polar Magnetosphere Radiator Warning',
        description: 'Payload radiator temperature reached 36.2°C during high-latitude scientific pass.',
        relatedSatellite: satellites[5]?.name || 'OPS-SAT-6',
        recommendation: 'Activate secondary louver cooling and monitor thermal dissipation.',
        severity: 'WARNING',
      },
      {
        id: 'rt-6',
        timestamp: new Date(now - 1000 * 60 * 75).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        subsystem: 'PAYLOAD',
        title: 'Multispectral Imagery Package Downlink',
        description: 'Rapid-response flood monitoring imagery package (4.8 GB) downlinked to Bangalore station.',
        relatedSatellite: satellites[6]?.name || 'OPS-SAT-7',
        recommendation: 'Process multispectral band 4/8 TIFF imagery for emergency dispatch.',
        severity: 'SUCCESS',
      },
      {
        id: 'rt-7',
        timestamp: new Date(now - 1000 * 60 * 95).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        subsystem: 'AI',
        title: 'Edge AI Processing Node Critical Anomaly',
        description: 'High Elliptical Orbit edge AI accelerator hardware ECC error threshold exceeded.',
        relatedSatellite: satellites[7]?.name || 'OPS-SAT-8',
        recommendation: 'Initiate cold reboot sequence on edge NPU board during ground station window.',
        severity: 'CRITICAL',
      },
    ];

    defaults.forEach(d => {
      if (!items.some(it => it.title === d.title)) {
        items.push(d);
      }
    });

    return items.slice(0, 8);
  }, [missionEvents, alerts, satellites]);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  if (timelineItems.length === 0) {
    return (
      <section className="fleet-section" aria-label={FLEET_SECTION_TITLES.timeline}>
        <div className="fleet-section-header">
          <span className="section-icon">
            <History size={18} />
          </span>
          <h2>{FLEET_SECTION_TITLES.timeline}</h2>
        </div>

        <EmptyState
          icon={<Activity size={40} />}
          title="No Fleet Events Logged"
          description="Timeline will populate as operational maneuvers, telemetry events, and alerts occur."
        />
      </section>
    );
  }

  return (
    <section className="fleet-section" aria-label={FLEET_SECTION_TITLES.timeline}>
      <div className="fleet-section-header">
        <span className="section-icon">
          <History size={18} />
        </span>
        <h2>{FLEET_SECTION_TITLES.timeline}</h2>
      </div>

      <div className="fleet-timeline-container">
        <div className="timeline-vertical-line" />

        <div className="timeline-items-list">
          {timelineItems.map((evt) => {
            const isExpanded = expandedId === evt.id;
            const sevKey = evt.severity.toLowerCase();

            return (
              <div 
                key={evt.id} 
                className={`fleet-timeline-card severity-${sevKey} ${isExpanded ? 'is-expanded' : ''}`}
                onClick={() => toggleExpand(evt.id)}
              >
                <div className="timeline-card-header">
                  <div className="timeline-icon-box">
                    {getSubsystemIcon(evt.subsystem, evt.severity)}
                  </div>

                  <div className="timeline-card-title-group">
                    <div className="timeline-subsystem-badge">{evt.subsystem.toUpperCase()}</div>
                    <div className="timeline-event-title">{evt.title}</div>
                  </div>

                  <div className="timeline-meta-right">
                    <span className="timeline-time-text">{evt.timestamp}</span>
                    <button type="button" className="timeline-expand-btn">
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="timeline-card-expanded-content animate-fade-in">
                    <div className="expanded-row">
                      <span className="expanded-lbl">Description:</span>
                      <p className="expanded-txt">{evt.description}</p>
                    </div>

                    <div className="expanded-grid">
                      <div className="expanded-item">
                        <span className="expanded-lbl">Related Satellite:</span>
                        <span className="expanded-val color-blue">{evt.relatedSatellite}</span>
                      </div>

                      <div className="expanded-item">
                        <span className="expanded-lbl">Severity Level:</span>
                        <span className={`expanded-val severity-tag-${sevKey}`}>{evt.severity}</span>
                      </div>
                    </div>

                    <div className="expanded-recommendation-box" style={{ borderLeftColor: evt.severity === 'CRITICAL' ? 'var(--color-accent-red)' : evt.severity === 'WARNING' ? 'var(--color-accent-amber)' : 'var(--color-accent-blue)' }}>
                      <span className="rec-title">OPERATOR RECOMMENDATION</span>
                      <p className="rec-text">{evt.recommendation}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default React.memo(FleetMissionTimeline);
