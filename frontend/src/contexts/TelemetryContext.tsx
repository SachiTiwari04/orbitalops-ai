import React, { createContext, useContext, useState, useCallback, useEffect, useRef, type ReactNode } from 'react';
import type { TelemetryRecord, DigitalTwinState, TelemetryHistoryPoint, SystemMetrics } from '@/types';
import { generateLiveTelemetry, generateDigitalTwinState, generateSystemMetrics, generateTelemetryHistory, computePhysicsAtStep } from '@/services/mockData';
import { getLatestTelemetry, getDigitalTwinState, getTelemetryHistory } from '@/services/api';
import { useConnection } from './ConnectionContext';
import { useAlerts } from './AlertContext';
import { useMission } from './MissionContext';

const TELEMETRY_REFRESH_MS = 1000; // 1 second polling
const HISTORY_MAX_POINTS = 300; // 300 samples for robust analytics

interface TelemetryContextValue {
  telemetry: TelemetryRecord | null;
  digitalTwin: DigitalTwinState | null;
  history: TelemetryHistoryPoint[];
  systemMetrics: SystemMetrics;
  refresh: () => void;
}

const TelemetryContext = createContext<TelemetryContextValue | null>(null);

export function TelemetryProvider({ children }: { children: ReactNode }) {
  const { activeSatelliteId } = useMission();
  const [telemetry, setTelemetry] = useState<TelemetryRecord | null>(null);
  const [digitalTwin, setDigitalTwin] = useState<DigitalTwinState | null>(null);
  const [history, setHistory] = useState<TelemetryHistoryPoint[]>([]);
  const [systemMetrics, setSystemMetrics] = useState<SystemMetrics>(() => generateSystemMetrics());
  
  const { connectionState, setConnectionState } = useConnection();
  const { addAlert } = useAlerts();

  // Refs for tracking mutable state without triggering re-renders in the effect dependency array
  const lastTimestampRef = useRef<string | null>(null);
  const retryCountRef = useRef<number>(0);
  const intervalRef = useRef<number | null>(null);
  const activeSatelliteIdRef = useRef<string | null>(activeSatelliteId);
  const lastHealthRef = useRef<string | null>(null);
  const historyHydratedRef = useRef<boolean>(false);
  const connectionStateRef = useRef(connectionState);

  const orbitStepRef = useRef<number>(0);
  const prevTempRef = useRef<number>(22.8);
  const prevBatRef = useRef<number>(86.4);

  // Sync connection state
  useEffect(() => {
    connectionStateRef.current = connectionState;
  }, [connectionState]);

  // Sync ref & reset history hydration flag on satellite change
  useEffect(() => {
    if (activeSatelliteIdRef.current !== activeSatelliteId) {
      activeSatelliteIdRef.current = activeSatelliteId;
      historyHydratedRef.current = false;
      orbitStepRef.current = 0;
      prevTempRef.current = 22.8;
      prevBatRef.current = 86.4;
    }
  }, [activeSatelliteId]);

  const fetchTelemetry = useCallback(async () => {
    const satId = activeSatelliteIdRef.current;
    if (!satId) return; // Wait for MissionContext to initialize

    // Do not poll if still loading or if Empty Mission
    if (connectionStateRef.current === 'Loading' || connectionStateRef.current === 'Empty Mission') {
      return; 
    }

    const isDemoMode = connectionStateRef.current === 'Demo Mode';

    let currentTel: TelemetryRecord;
    let currentTwin: DigitalTwinState;

    // 1. Initial History Hydration — fetch 100 historical points on boot or satellite switch
    if (!historyHydratedRef.current) {
      historyHydratedRef.current = true;
      const nowMs = Date.now();

      if (isDemoMode) {
        setHistory(generateTelemetryHistory(100));
      } else {
        try {
          const histRecords = await getTelemetryHistory(satId, 100);
          if (histRecords && histRecords.length > 0) {
            const lastRec = histRecords[histRecords.length - 1];
            const latestBackendTime = lastRec ? new Date(lastRec.timestamp).getTime() : 0;
            const timeOffset = isNaN(latestBackendTime) || latestBackendTime === 0 ? 0 : nowMs - latestBackendTime;

            const formattedHistory: TelemetryHistoryPoint[] = histRecords.map((rec) => {
              const originalTime = new Date(rec.timestamp).getTime();
              const normalizedIso = isNaN(originalTime) ? new Date().toISOString() : new Date(originalTime + timeOffset).toISOString();
              return {
                timestamp: normalizedIso,
                latitude: rec.latitude,
                longitude: rec.longitude,
                battery: rec.battery,
                temperature: rec.temperature,
                signal_strength: rec.signal_strength,
                altitude: rec.altitude,
                speed: rec.speed,
                voltage: rec.voltage,
                current: rec.current,
              };
            });
            setHistory(formattedHistory);
          }
        } catch (e) {
          const mockHist = generateTelemetryHistory(100);
          setHistory(mockHist);
        }
      }
    }

    try {
      if (isDemoMode) {
        currentTel = generateLiveTelemetry(satId);
        currentTwin = generateDigitalTwinState(satId, currentTel);
      } else {
        if (retryCountRef.current > 0) {
          setConnectionState('Reconnecting');
        }

        // Fetch from API
        const [tel, twin] = await Promise.all([
          getLatestTelemetry(satId),
          getDigitalTwinState(satId),
        ]);
        
        currentTel = tel;
        currentTwin = twin;
        
        // If we recovered from errors
        if (retryCountRef.current > 0) {
          retryCountRef.current = 0;
          addAlert({
            severity: 'SUCCESS',
            category: 'SYSTEM',
            source: 'Telemetry Engine',
            message: 'Connection restored to backend API.'
          });
        }
        setConnectionState('Connected');
      }
    } catch (err) {
      retryCountRef.current += 1;
      
      // After 3 failed retries, fallback to mock data
      if (retryCountRef.current > 3) {
        if (retryCountRef.current === 4) {
          addAlert({
            severity: 'CRITICAL',
            category: 'SYSTEM',
            source: 'Telemetry Engine',
            message: 'Backend unreachable. Switching to mock telemetry stream.'
          });
        }
        setConnectionState('Demo Mode');
        currentTel = generateLiveTelemetry(satId);
        currentTwin = generateDigitalTwinState(satId, currentTel);
      } else {
        setConnectionState('Reconnecting');
        return;
      }
    }

    // Advance orbital physics simulation step for realistic telemetry variations
    orbitStepRef.current += 1;
    const phys = computePhysicsAtStep(
      orbitStepRef.current,
      prevTempRef.current,
      prevBatRef.current
    );
    prevTempRef.current = phys.temperature;
    prevBatRef.current = phys.battery;

    const nowIso = new Date().toISOString();
    const liveTel: TelemetryRecord = {
      ...currentTel,
      battery: phys.battery,
      temperature: phys.temperature,
      voltage: phys.voltage,
      current: phys.current,
      latitude: phys.latitude,
      longitude: phys.longitude,
      altitude: phys.altitude,
      speed: phys.speed,
      signal_strength: phys.signal_strength,
      timestamp: nowIso,
    };
    const liveTwin: DigitalTwinState = {
      ...currentTwin,
      battery_percentage: phys.battery,
      temperature: phys.temperature,
      signal_strength: phys.signal_strength,
      timestamp: nowIso,
    };

    // Detect State Changes for Alert Engine
    if (lastHealthRef.current !== null && lastHealthRef.current !== liveTwin.operational_status) {
      const severity = liveTwin.operational_status === 'CRITICAL' ? 'CRITICAL' 
                     : liveTwin.operational_status === 'DRIFTING' ? 'WARNING' : 'INFO';
                     
      addAlert({
        severity,
        category: 'DIGITAL_TWIN',
        source: 'Digital Twin Engine',
        message: `Satellite health status changed to ${liveTwin.operational_status}`
      });
    }
    lastHealthRef.current = liveTwin.operational_status;

    if (liveTel.battery < 20) {
      addAlert({
        severity: 'WARNING',
        category: 'POWER',
        source: 'Telemetry',
        message: 'Battery critically low (<20%)'
      });
    }
    if (liveTel.signal_strength < 30) {
      addAlert({
        severity: 'WARNING',
        category: 'COMM',
        source: 'Telemetry',
        message: 'Signal strength degraded (<30%)'
      });
    }

    // Update state
    setTelemetry(liveTel);
    setDigitalTwin(liveTwin);
    setSystemMetrics(generateSystemMetrics());

    // Continuously append new telemetry samples to history buffer (max 600 points)
    setHistory(prev => {
      const newPoint: TelemetryHistoryPoint = {
        timestamp: liveTel.timestamp,
        latitude: liveTel.latitude,
        longitude: liveTel.longitude,
        battery: liveTel.battery,
        temperature: liveTel.temperature,
        signal_strength: liveTel.signal_strength,
        altitude: liveTel.altitude,
        speed: liveTel.speed,
        voltage: liveTel.voltage,
        current: liveTel.current,
      };
      
      const updated = [...prev, newPoint];
      const maxPoints = 600;
      if (updated.length > maxPoints) {
        return updated.slice(updated.length - maxPoints);
      }
      return updated;
    });

  }, [addAlert, setConnectionState]);

  // Boot up the telemetry polling engine
  useEffect(() => {
    // Initial fetch immediately
    fetchTelemetry();

    // Setup polling
    intervalRef.current = window.setInterval(fetchTelemetry, TELEMETRY_REFRESH_MS);

    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchTelemetry]);

  const value: TelemetryContextValue = {
    telemetry,
    digitalTwin,
    history,
    systemMetrics,
    refresh: fetchTelemetry,
  };

  return (
    <TelemetryContext.Provider value={value}>
      {children}
    </TelemetryContext.Provider>
  );
}

export function useTelemetry(): TelemetryContextValue {
  const context = useContext(TelemetryContext);
  if (!context) {
    throw new Error('useTelemetry must be used within a TelemetryProvider');
  }
  return context;
}
