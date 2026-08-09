import React, { useMemo, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { ChartContainer, AreaChart, ChartToolbar } from '@/components/charts';
import type { TimeSeriesPoint } from '@/components/charts';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { ANALYTICS_SECTION_TITLES, AVAILABLE_METRIC_SERIES } from '../constants';

const ComparativeTrends: React.FC = () => {
  const { history } = useTelemetry();

  // Active series toggle state (defaults to battery & temperature & signal)
  const [activeKeys, setActiveKeys] = useState<string[]>(['battery', 'temperature', 'signal_strength']);

  const toggleMetric = (key: string) => {
    setActiveKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  // Build multi-metric time-series points
  const chartData = useMemo<TimeSeriesPoint[]>(() => {
    if (!history || history.length === 0) {
      const now = Date.now();
      return Array.from({ length: 15 }).map((_, i) => ({
        timestamp: new Date(now - (15 - i) * 60000).toISOString(),
        battery: 80 + (i % 5) * 2,
        voltage: 28.0 + (i % 3) * 0.2,
        temperature: 20.0 + (i % 4) * 0.8,
        signal_strength: 85 + (i % 6),
        cpu_usage: 30 + (i % 5) * 4,
      })) as unknown as TimeSeriesPoint[];
    }

    return history.map((pt) => ({
      timestamp: pt.timestamp,
      battery: pt.battery,
      voltage: pt.voltage,
      temperature: pt.temperature,
      signal_strength: pt.signal_strength,
      cpu_usage: Math.round((pt.battery + pt.temperature) / 2),
    })) as unknown as TimeSeriesPoint[];
  }, [history]);

  // Active series configuration for chart
  const activeSeriesConfigs = useMemo(() => {
    return AVAILABLE_METRIC_SERIES.filter((m) => activeKeys.includes(m.key)).map((m) => ({
      dataKey: m.key,
      label: m.label,
      color: m.color,
      strokeWidth: 2,
    }));
  }, [activeKeys]);

  const formatXAxis = (tickItem: string | number) => {
    try {
      const d = new Date(tickItem);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return String(tickItem);
    }
  };

  return (
    <section className="an-section" aria-label={ANALYTICS_SECTION_TITLES.comparativeTrends}>
      <div className="an-section-header">
        <span className="section-icon">
          <TrendingUp size={18} />
        </span>
        <h2>{ANALYTICS_SECTION_TITLES.comparativeTrends}</h2>
        <span className="an-scope-chip">SATELLITE • OPS-SAT-1</span>
      </div>

      <ChartContainer
        title="OPS-SAT-1 Telemetry Time-Series Overlay"
        subtitle="Synchronized multi-subsystem telemetry trends for primary spacecraft ring buffer"
        toolbar={
          <ChartToolbar
            leftSlot={
              <div className="an-series-selector">
                {AVAILABLE_METRIC_SERIES.map((m) => {
                  const isActive = activeKeys.includes(m.key);
                  return (
                    <button
                      key={m.key}
                      className={`an-series-pill ${isActive ? 'active' : ''}`}
                      onClick={() => toggleMetric(m.key)}
                    >
                      <span className="an-series-dot" style={{ background: m.color }} />
                      {m.label}
                    </button>
                  );
                })}
              </div>
            }
          />
        }
      >
        <div style={{ height: '320px', width: '100%' }}>
          <AreaChart
            data={chartData}
            series={activeSeriesConfigs}
            xAxis={{ tickFormatter: formatXAxis }}
            showLegend
          />
        </div>
      </ChartContainer>
    </section>
  );
};

export default React.memo(ComparativeTrends);
