import React from 'react';
import { Play, Pause, RotateCcw, FastForward, Rewind } from 'lucide-react';
import type { PlaybackState } from '../types';
import { SIMULATION_SECTION_TITLES } from '../constants';

interface PlaybackControlsProps {
  playback: PlaybackState;
  onTogglePlay: () => void;
  onReset: () => void;
  onSeek: (minute: number) => void;
  onChangeSpeed: (speed: number) => void;
}

const SPEED_OPTIONS = [0.5, 1, 5, 10, 60];

const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  playback,
  onTogglePlay,
  onReset,
  onSeek,
  onChangeSpeed,
}) => {
  const currentHour = Math.floor(playback.currentMinute / 60);
  const currentMin = playback.currentMinute % 60;
  const timeStr = `T+${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}:00`;

  return (
    <section className="sim-section" aria-label={SIMULATION_SECTION_TITLES.playback}>
      <div className="sim-section-header">
        <span className="section-icon">
          <Play size={18} />
        </span>
        <h2>{SIMULATION_SECTION_TITLES.playback}</h2>
      </div>

      <div className="sim-playback-bar">
        <button
          className="sim-playback-btn"
          onClick={onReset}
          title="Reset Playback Clock"
        >
          <RotateCcw size={16} />
        </button>

        <button
          className="sim-playback-btn"
          onClick={() => onSeek(Math.max(0, playback.currentMinute - 60))}
          title="Rewind 1 Hour"
        >
          <Rewind size={16} />
        </button>

        <button
          className="sim-playback-btn"
          onClick={onTogglePlay}
          style={{ background: 'var(--color-accent-blue)', color: '#000000', borderColor: 'var(--color-accent-blue)' }}
          title={playback.isPlaying ? 'Pause Playback' : 'Start Playback'}
        >
          {playback.isPlaying ? <Pause size={18} /> : <Play size={18} />}
        </button>

        <button
          className="sim-playback-btn"
          onClick={() => onSeek(Math.min(playback.maxMinutes, playback.currentMinute + 60))}
          title="Fast Forward 1 Hour"
        >
          <FastForward size={16} />
        </button>

        <div className="sim-scrubber-track">
          <input
            type="range"
            min="0"
            max={playback.maxMinutes}
            step="15"
            value={playback.currentMinute}
            onChange={(e) => onSeek(parseInt(e.target.value, 10))}
          />
          <span className="sim-time-display">{timeStr}</span>
        </div>

        {/* Speed Multipliers */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
          {SPEED_OPTIONS.map((spd) => (
            <button
              key={spd}
              className={`an-time-btn ${playback.speed === spd ? 'active' : ''}`}
              onClick={() => onChangeSpeed(spd)}
            >
              {spd}x
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default React.memo(PlaybackControls);
