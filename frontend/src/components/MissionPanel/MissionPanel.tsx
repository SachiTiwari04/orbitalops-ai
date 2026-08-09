import React from 'react';
import {
  Mountain,
  Gauge,
  Battery,
  Radio,
  Thermometer,
  Orbit,
  Heart,
  Zap,
  Signal,
  MoreHorizontal
} from 'lucide-react';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { MetricCard } from '@/components/ui';
import PanelHeader from '@/components/PanelHeader/PanelHeader';
import './MissionPanel.css';

const MissionPanel: React.FC = () => {
  const { telemetry, digitalTwin } = useTelemetry();

  if (!telemetry || !digitalTwin) {
    return <div className="mission-panel loading">Initializing Telemetry...</div>;
  }

  // Derived metrics
  const powerOutput = (telemetry.voltage * telemetry.current).toFixed(1);
  
  return (
    <aside className="mission-panel" role="complementary" aria-label="Mission Metrics">
      <PanelHeader 
        title="Live Telemetry" 
        action={
          <button className="panel-header-btn" aria-label="More options">
            <MoreHorizontal size={16} />
          </button>
        }
      />
      
      <div className="metrics-grid">
        <MetricCard
          icon={<Mountain size={18} />}
          label="Altitude"
          value={telemetry.altitude}
          unit="km"
          status={telemetry.altitude < 380 ? 'warning' : 'nominal'}
          trend="stable"
        />
        
        <MetricCard
          icon={<Gauge size={18} />}
          label="Velocity"
          value={telemetry.speed}
          unit="m/s"
          status="nominal"
          trend="up"
          decimals={0}
        />
        
        <MetricCard
          icon={<Battery size={18} />}
          label="Battery"
          value={telemetry.battery}
          unit="%"
          status={telemetry.battery < 30 ? 'critical' : telemetry.battery < 50 ? 'warning' : 'nominal'}
          trend="down"
          decimals={0}
        />
        
        <MetricCard
          icon={<Radio size={18} />}
          label="Comms Link"
          value={1}
          unit="OK"
          status="nominal"
          trend="stable"
          decimals={0}
        />
        
        <MetricCard
          icon={<Thermometer size={18} />}
          label="Temperature"
          value={telemetry.temperature}
          unit="°C"
          status={telemetry.temperature > 35 || telemetry.temperature < 0 ? 'warning' : 'nominal'}
          trend="stable"
        />
        
        <MetricCard
          icon={<Orbit size={18} />}
          label="Orbit Phase"
          value={1}
          unit="SUN"
          status="nominal"
          trend="stable"
          decimals={0}
        />
        
        <MetricCard
          icon={<Heart size={18} />}
          label="Health Score"
          value={digitalTwin.health_score}
          unit="/100"
          status={digitalTwin.health_score < 50 ? 'critical' : digitalTwin.health_score < 75 ? 'warning' : 'nominal'}
          trend="stable"
          decimals={1}
        />
        
        <MetricCard
          icon={<Zap size={18} />}
          label="Power Output"
          value={parseFloat(powerOutput)}
          unit="W"
          status="nominal"
          trend="stable"
          decimals={1}
        />
        
        <MetricCard
          icon={<Signal size={18} />}
          label="Signal Strength"
          value={telemetry.signal_strength}
          unit="%"
          status={telemetry.signal_strength < 60 ? 'critical' : telemetry.signal_strength < 75 ? 'warning' : 'nominal'}
          trend="stable"
          decimals={0}
        />
      </div>
    </aside>
  );
};

export default React.memo(MissionPanel);
