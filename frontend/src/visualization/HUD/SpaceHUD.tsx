import React from 'react';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { useConnection } from '@/contexts/ConnectionContext';
import './SpaceHUD.css';

const SpaceHUD: React.FC = () => {
  const { telemetry, digitalTwin } = useTelemetry();
  const { connectionState } = useConnection();

  if (!telemetry) return null;

  return (
    <div className="space-hud pointer-events-none">
      <div className="hud-corners top-left" />
      <div className="hud-corners top-right" />
      <div className="hud-corners bottom-left" />
      <div className="hud-corners bottom-right" />
      
      {/* Top Left */}
      <div className="hud-element hud-top-left">
        <div className="hud-label">CAMERA VIEW</div>
        <div className="hud-value">ORBITAL-1</div>
        <div className="hud-label mt-2">LAT/LON</div>
        <div className="hud-value">{telemetry.latitude.toFixed(2)}°, {telemetry.longitude.toFixed(2)}°</div>
      </div>
      
      {/* Top Right */}
      <div className="hud-element hud-top-right">
        <div className="hud-label text-right">TELEMETRY LINK</div>
        <div className="hud-value text-right">{connectionState.toUpperCase()}</div>
        <div className="hud-label text-right mt-2">TIMESTAMP</div>
        <div className="hud-value text-right text-mono">{new Date(telemetry.timestamp).toLocaleTimeString()}</div>
      </div>

      {/* Bottom Left */}
      <div className="hud-element hud-bottom-left">
        <div className="hud-label">ALTITUDE</div>
        <div className="hud-value">{telemetry.altitude.toFixed(1)} km</div>
        <div className="hud-label mt-2">VELOCITY</div>
        <div className="hud-value">{telemetry.speed.toFixed(0)} m/s</div>
      </div>
      
      {/* Bottom Right */}
      <div className="hud-element hud-bottom-right">
        <div className="hud-label">SYSTEM STATUS</div>
        <div className={`hud-value text-${digitalTwin?.operational_status.toLowerCase() ?? 'nominal'}`}>
          {digitalTwin?.operational_status ?? 'NOMINAL'}
        </div>
      </div>
      
      <div className="hud-crosshair" />
    </div>
  );
};

export default React.memo(SpaceHUD);
