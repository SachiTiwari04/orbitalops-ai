import React, { useMemo } from 'react';
import {
  LineChartEngine as LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChartEngine as AreaChart,
  Area
} from '@/components/charts/adapters/recharts';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { useAlerts } from '@/contexts/AlertContext';
import { useMission } from '@/contexts/MissionContext';
import { useAI } from '@/contexts/AIContext';
import { GlassCard } from '@/components/ui';
import './AnalyticsGrid.css';

interface DisplayEvent {
  id: string;
  timestamp: string;
  source: string;
  message: string;
  severity: 'INFO' | 'SUCCESS' | 'WARNING' | 'CRITICAL';
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <p className="tooltip-time">{new Date(label).toLocaleTimeString()}</p>
        {payload.map((entry: any, index: number) => (
          <p key={`item-${index}`} className="tooltip-value" style={{ color: entry.color }}>
            {`${entry.name}: ${entry.value}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const AnalyticsGrid: React.FC = () => {
  const { history, systemMetrics, telemetry, digitalTwin } = useTelemetry();
  const { alerts } = useAlerts();
  const { events: missionEvents } = useMission();
  const { intelligence } = useAI();

  // Synthesize rich subsystem events for the dual-column operational log
  const formattedEvents = useMemo<DisplayEvent[]>(() => {
    const list: DisplayEvent[] = [];

    // 1. Map alerts from AlertContext
    if (alerts && alerts.length > 0) {
      alerts.forEach(a => {
        list.push({
          id: a.id,
          timestamp: a.timestamp,
          source: a.source || 'SYSTEM',
          message: a.message,
          severity: a.severity === 'CRITICAL' ? 'CRITICAL' : a.severity === 'WARNING' ? 'WARNING' : 'INFO',
        });
      });
    }

    // 2. Map mission events from MissionContext
    if (missionEvents && missionEvents.length > 0) {
      missionEvents.forEach(e => {
        list.push({
          id: e.id,
          timestamp: e.timestamp,
          source: e.source || 'MISSION',
          message: e.message,
          severity: e.type === 'critical' ? 'CRITICAL' : e.type === 'warning' ? 'WARNING' : e.type === 'success' ? 'SUCCESS' : 'INFO',
        });
      });
    }

    // 3. Fallback / Seed rich operational subsystem events
    const now = Date.now();
    const defaultSubsystemEvents: DisplayEvent[] = [
      {
        id: 'ev-1',
        timestamp: new Date(now - 1000 * 45).toISOString(),
        source: 'COMMS',
        message: 'Goldstone GS-1 X-band telemetry link acquired. Downlink rate: 150 Mbps.',
        severity: 'SUCCESS',
      },
      {
        id: 'ev-2',
        timestamp: new Date(now - 1000 * 60 * 2).toISOString(),
        source: 'PAYLOAD',
        message: 'Multispectral sensor calibration cycle complete. SNR ratio nominal.',
        severity: 'INFO',
      },
      {
        id: 'ev-3',
        timestamp: new Date(now - 1000 * 60 * 4).toISOString(),
        source: 'GNC',
        message: 'Orbit inclination trim burn sequence scheduled for 14:20 UTC.',
        severity: 'INFO',
      },
      {
        id: 'ev-4',
        timestamp: new Date(now - 1000 * 60 * 7).toISOString(),
        source: 'ADCS',
        message: 'Reaction wheel #3 momentum desaturation completed successfully.',
        severity: 'SUCCESS',
      },
      {
        id: 'ev-5',
        timestamp: new Date(now - 1000 * 60 * 10).toISOString(),
        source: 'EPS',
        message: `Solar array sun tracking locked. Battery state: ${telemetry ? Math.round(telemetry.battery) : 88}%.`,
        severity: 'SUCCESS',
      },
      {
        id: 'ev-6',
        timestamp: new Date(now - 1000 * 60 * 14).toISOString(),
        source: 'TCS',
        message: `Thermal subsystem operating within bounds. Radiator temp: ${telemetry ? telemetry.temperature.toFixed(1) : '24.2'}°C.`,
        severity: 'INFO',
      },
      {
        id: 'ev-7',
        timestamp: new Date(now - 1000 * 60 * 18).toISOString(),
        source: 'GROUND',
        message: 'Svalbard GS-3 pass handover initiated. Elevation angle: 42°.',
        severity: 'INFO',
      },
      {
        id: 'ev-8',
        timestamp: new Date(now - 1000 * 60 * 22).toISOString(),
        source: 'MECHANICAL',
        message: 'High-gain antenna articulation gimbal sweep verified nominal.',
        severity: 'SUCCESS',
      },
      {
        id: 'ev-9',
        timestamp: new Date(now - 1000 * 60 * 28).toISOString(),
        source: 'AI ENGINE',
        message: intelligence?.recommendations[0]?.action 
          ? `AI Rec: ${intelligence.recommendations[0].action}` 
          : 'Predictive thermal model completed. Zero transient spikes projected.',
        severity: 'INFO',
      },
      {
        id: 'ev-10',
        timestamp: new Date(now - 1000 * 60 * 35).toISOString(),
        source: 'DIGITAL TWIN',
        message: `Digital Twin state sync completed (${digitalTwin?.health_score || 96}/100 fidelity).`,
        severity: 'SUCCESS',
      },
      {
        id: 'ev-11',
        timestamp: new Date(now - 1000 * 60 * 42).toISOString(),
        source: 'SYSTEM',
        message: 'Subsystem health diagnostics routine executed without errors.',
        severity: 'INFO',
      },
      {
        id: 'ev-12',
        timestamp: new Date(now - 1000 * 60 * 50).toISOString(),
        source: 'EPS',
        message: 'Secondary battery cell heater toggled OFF at target threshold.',
        severity: 'INFO',
      },
    ];

    defaultSubsystemEvents.forEach(de => {
      if (!list.some(existing => existing.message === de.message)) {
        list.push(de);
      }
    });

    return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [alerts, missionEvents, telemetry, digitalTwin, intelligence]);

  return (
    <div className="analytics-grid" role="region" aria-label="Mission Analytics">
      
      {/* Row 1, Col 1-2: Telemetry Trends */}
      <GlassCard title="Telemetry Trends" className="span-2" style={{ animationDelay: '0.2s' }}>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis 
                dataKey="timestamp" 
                tickFormatter={(timeStr) => new Date(timeStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                stroke="var(--color-text-tertiary)"
                tick={{ fill: 'var(--color-text-tertiary)', fontSize: 10 }}
                tickMargin={10}
              />
              <YAxis 
                yAxisId="left"
                stroke="var(--color-text-tertiary)"
                tick={{ fill: 'var(--color-text-tertiary)', fontSize: 10 }}
              />
              <YAxis 
                yAxisId="right" 
                orientation="right" 
                stroke="var(--color-text-tertiary)"
                tick={{ fill: 'var(--color-text-tertiary)', fontSize: 10 }}
                domain={[0, 100]}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line isAnimationActive={false} yAxisId="left" type="monotone" dataKey="temperature" name="Temp (°C)" stroke="var(--color-accent-blue)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
              <Line isAnimationActive={false} yAxisId="right" type="monotone" dataKey="battery" name="Battery (%)" stroke="var(--color-accent-green)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Row 1, Col 3: Signal Quality */}
      <GlassCard title="Signal Quality" style={{ animationDelay: '0.3s' }}>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSignal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-accent-purple)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="var(--color-accent-purple)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)' }} />
              <Area isAnimationActive={false} type="monotone" dataKey="signal_strength" name="Signal" stroke="var(--color-accent-purple)" fillOpacity={1} fill="url(#colorSignal)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Row 2, Col 1: CPU Usage */}
      <GlassCard title="CPU Usage" status={systemMetrics.cpu_usage > 80 ? 'WARNING' : 'nominal'} style={{ animationDelay: '0.4s' }}>
        <div className="metric-circular-container">
          <svg viewBox="0 0 36 36" className="circular-chart">
            <path className="circle-bg"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <path className="circle-progress"
              strokeDasharray={`${systemMetrics.cpu_usage}, 100`}
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <text x="18" y="20.5" className="percentage">{Math.round(systemMetrics.cpu_usage)}%</text>
          </svg>
        </div>
      </GlassCard>

      {/* Row 2, Col 2: Memory Usage */}
      <GlassCard title="Memory Usage" status={systemMetrics.memory_usage > 85 ? 'WARNING' : 'nominal'} style={{ animationDelay: '0.5s' }}>
        <div className="metric-circular-container">
          <svg viewBox="0 0 36 36" className="circular-chart memory">
            <path className="circle-bg"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <path className="circle-progress"
              strokeDasharray={`${systemMetrics.memory_usage}, 100`}
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <text x="18" y="20.5" className="percentage">{Math.round(systemMetrics.memory_usage)}%</text>
          </svg>
        </div>
      </GlassCard>

      {/* Row 2, Col 3: System Uptime */}
      <GlassCard title="System Uptime" status="nominal" style={{ animationDelay: '0.55s' }}>
        <div className="metric-circular-container">
          <div className="uptime-display">
            <span className="uptime-hours">{systemMetrics.uptime_hours.toFixed(1)}h</span>
            <span className="uptime-label">CONTINUOUS UPTIME</span>
            <span className="power-label">PWR DRAW: {systemMetrics.power_consumption.toFixed(0)}W</span>
          </div>
        </div>
      </GlassCard>

      {/* Row 3: Dual-Column Full-Width Recent Subsystem Events Log */}
      <GlassCard title="Recent Subsystem Events Log" className="span-3" style={{ animationDelay: '0.6s' }}>
        <div className="event-list-container">
          <ul className="event-grid">
            {formattedEvents.map(event => {
              const sevKey = event.severity.toLowerCase();
              return (
                <li key={event.id} className="event-card-item">
                  <span className={`event-dot-indicator event-dot-${sevKey}`} />
                  <div className="event-card-details">
                    <div className="event-card-top">
                      <span className="event-subsystem-badge">{event.source.toUpperCase()}</span>
                      <span className="event-timestamp">
                        {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                    <span className="event-message-text">{event.message}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </GlassCard>

    </div>
  );
};

export default React.memo(AnalyticsGrid);
