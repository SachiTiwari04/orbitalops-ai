import React, { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { MissionInfo, MissionEvent, Satellite } from '@/types';
import { mockSatellites, generateMissionEvents } from '@/services/mockData';
import { checkHealth, getSatellites } from '@/services/api';
import { useConnection } from './ConnectionContext';
import { useAlerts } from './AlertContext';

interface MissionContextValue {
  /** Current mission information */
  mission: MissionInfo;
  /** List of satellites in the mission */
  satellites: Satellite[];
  /** Active satellite UUID */
  activeSatelliteId: string | null;
  /** Active satellite object */
  activeSatellite: Satellite | null;
  /** Recent mission events */
  events: MissionEvent[];
  /** Set the active satellite by ID */
  setActiveSatellite: (id: string) => void;
}

const MissionContext = createContext<MissionContextValue | null>(null);

const DEFAULT_MISSION: Omit<MissionInfo, 'activeSatelliteId'> = {
  name: 'ORBITAL-OPS PRIMARY',
  id: 'MISSION-2026-OPS-001',
  status: 'NOMINAL',
  startTime: '2026-07-06T00:00:00Z',
};

export function MissionProvider({ children }: { children: ReactNode }) {
  const [mission, setMission] = useState<MissionInfo>({ ...DEFAULT_MISSION, activeSatelliteId: '' });
  const [satellites, setSatellites] = useState<Satellite[]>([]);
  const [activeSatelliteId, setActiveSatelliteIdState] = useState<string | null>(null);
  const [events] = useState<MissionEvent[]>(() => generateMissionEvents());
  
  const { setConnectionState } = useConnection();
  const { addAlert } = useAlerts();

  // Initialization flow
  useEffect(() => {
    let mounted = true;

    const initMission = async () => {
      setConnectionState('Loading');
      try {
        const isHealthy = await checkHealth();
        
        if (isHealthy) {
          const sats = await getSatellites();
          if (!mounted) return;

          if (sats.length > 0) {
            setSatellites(sats);
            setActiveSatelliteIdState(sats[0]!.id);
            setMission(prev => ({ ...prev, activeSatelliteId: sats[0]!.id }));
            setConnectionState('Connecting'); // Proceed to telemetry connection
          } else {
            setSatellites([]);
            setConnectionState('Empty Mission');
            addAlert({
              severity: 'WARNING',
              category: 'SYSTEM',
              source: 'Mission Control',
              message: 'No satellites found in database.',
            });
          }
        } else {
          // Backend offline
          if (!mounted) return;
          setSatellites(mockSatellites);
          setActiveSatelliteIdState(mockSatellites[0]!.id);
          setMission(prev => ({ ...prev, activeSatelliteId: mockSatellites[0]!.id }));
          setConnectionState('Demo Mode');
          
          addAlert({
            severity: 'WARNING',
            category: 'SYSTEM',
            source: 'Mission Control',
            message: 'Backend unavailable. Initialized Demo Mode.',
          });
        }
      } catch (error) {
        if (!mounted) return;
        setSatellites(mockSatellites);
        setActiveSatelliteIdState(mockSatellites[0]!.id);
        setMission(prev => ({ ...prev, activeSatelliteId: mockSatellites[0]!.id }));
        setConnectionState('Demo Mode');
        
        addAlert({
          severity: 'CRITICAL',
          category: 'SYSTEM',
          source: 'Mission Control',
          message: 'Critical failure during initialization. Falling back to Demo Mode.',
        });
      }
    };

    initMission();

    return () => {
      mounted = false;
    };
  }, [setConnectionState, addAlert]);

  const setActiveSatellite = useCallback((id: string) => {
    setActiveSatelliteIdState(id);
    setMission(prev => ({ ...prev, activeSatelliteId: id }));
  }, []);

  const activeSatellite = React.useMemo(() => {
    return satellites.find(s => s.id === activeSatelliteId) || null;
  }, [satellites, activeSatelliteId]);

  const value: MissionContextValue = {
    mission,
    satellites,
    activeSatelliteId,
    activeSatellite,
    events,
    setActiveSatellite,
  };

  return (
    <MissionContext.Provider value={value}>
      {children}
    </MissionContext.Provider>
  );
}

export function useMission(): MissionContextValue {
  const context = useContext(MissionContext);
  if (!context) {
    throw new Error('useMission must be used within a MissionProvider');
  }
  return context;
}
