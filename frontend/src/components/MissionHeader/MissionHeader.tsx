import React, { useState, useEffect, useCallback } from 'react';
import {
  Satellite,
  Radio,
  Bell,
  Moon,
  User,
  Wifi,
  WifiOff,
  RefreshCw,
  ChevronDown,
  BrainCircuit,
} from 'lucide-react';
import { useMission } from '@/contexts/MissionContext';
import { useConnection } from '@/contexts/ConnectionContext';
import { useAlerts } from '@/contexts/AlertContext';
import { useInterval } from '@/hooks/useInterval';
import { StatusBadge } from '@/components/ui';
import './MissionHeader.css';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatUTC(date: Date): string {
  return date.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

function formatMET(startIso: string): string {
  const elapsed = Date.now() - new Date(startIso).getTime();
  if (elapsed < 0) return 'T-00:00:00';

  const totalSeconds = Math.floor(elapsed / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');

  if (days > 0) {
    return `MET ${days}d ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `MET ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface MissionHeaderProps {
  onToggleAI?: () => void;
}

const MissionHeader: React.FC<MissionHeaderProps> = ({ onToggleAI }) => {
  const { mission } = useMission();
  const { connectionState } = useConnection();
  const { unresolvedCount } = useAlerts();
  const [utcTime, setUtcTime] = useState(() => formatUTC(new Date()));
  const [met, setMet] = useState(() => formatMET(mission.startTime));

  // Update clocks every second
  useInterval(() => {
    setUtcTime(formatUTC(new Date()));
    setMet(formatMET(mission.startTime));
  }, 1000);

  const statusMap: Record<string, any> = {
    NOMINAL: 'nominal',
    DRIFTING: 'warning',
    CRITICAL: 'critical',
  };

  const isConnected = connectionState === 'Connected';
  const isRetrying = connectionState === 'Connecting' || connectionState === 'Reconnecting';

  return (
    <header className="mission-header glass-header" role="banner" aria-label="Mission Control Header">
      {/* Left: Logo + Mission Name */}
      <div className="header-left">
        <div className="header-logo" aria-label="OrbitalOps AI">
          <div className="logo-icon">
            <Satellite size={20} />
            <div className="logo-ring" />
          </div>
          <div className="logo-text">
            <span className="logo-title">OrbitalOps</span>
            <span className="logo-suffix">AI</span>
          </div>
        </div>

        <div className="header-divider-vertical" />

        <div className="header-mission-name">
          <span className="mission-label">MISSION</span>
          <span className="mission-name">{mission.name}</span>
        </div>
      </div>

      {/* Center: Timers */}
      <div className="header-center">
        <div className="header-timer" aria-live="polite" aria-label="Mission Elapsed Time">
          <span className="timer-label">MET</span>
          <span className="timer-value text-mono">{met}</span>
        </div>

        <div className="header-divider-vertical" />

        <div className="header-timer" aria-live="polite" aria-label="Current UTC Time">
          <span className="timer-label">UTC</span>
          <span className="timer-value text-mono">{utcTime}</span>
        </div>
      </div>

      {/* Right: Status, Notifications, User */}
      <div className="header-right">
        <div className="header-connection-status" aria-label={`Connection status: ${connectionState}`}>
          {isConnected ? (
            <Wifi size={14} className="connection-icon live" />
          ) : isRetrying ? (
            <RefreshCw size={14} className="connection-icon retrying animate-rotate" />
          ) : (
            <WifiOff size={14} className="connection-icon offline" />
          )}
          <span className="connection-label">{connectionState.toUpperCase()}</span>
        </div>

        <StatusBadge
          status={statusMap[mission.status] ?? 'nominal'}
          label={mission.status}
          pulse={mission.status !== 'NOMINAL'}
        />

        <button
          className="header-icon-btn ai-toggle-btn"
          aria-label="Toggle Mission Intelligence"
          id="header-ai-btn"
          title="Mission Intelligence Copilot"
          onClick={onToggleAI}
        >
          <BrainCircuit size={16} />
        </button>

        <button
          className="header-icon-btn"
          aria-label={`Notifications: ${unresolvedCount} unread`}
          id="header-notifications-btn"
        >
          <Bell size={16} />
          {unresolvedCount > 0 && (
            <span className="notification-badge">{unresolvedCount}</span>
          )}
        </button>

        <button
          className="header-icon-btn"
          aria-label="Theme toggle (coming soon)"
          id="header-theme-btn"
          title="Theme toggle — coming soon"
        >
          <Moon size={16} />
        </button>

        <button
          className="header-avatar"
          aria-label="User profile"
          id="header-user-btn"
        >
          <span className="avatar-initials">OP</span>
        </button>
      </div>
    </header>
  );
};

export default React.memo(MissionHeader);
