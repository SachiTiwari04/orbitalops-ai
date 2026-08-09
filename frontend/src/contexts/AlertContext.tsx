import React, { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

export type AlertSeverity = 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';

export interface MissionAlert {
  id: string;
  timestamp: string;
  severity: AlertSeverity;
  category: string;
  source: string;
  message: string;
  acknowledged: boolean;
  resolved: boolean;
}

interface AlertContextValue {
  alerts: MissionAlert[];
  addAlert: (alert: Omit<MissionAlert, 'id' | 'timestamp' | 'acknowledged' | 'resolved'>) => void;
  acknowledgeAlert: (id: string) => void;
  resolveAlert: (id: string) => void;
  unresolvedCount: number;
}

const AlertContext = createContext<AlertContextValue | null>(null);

export function AlertProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<MissionAlert[]>([]);

  const addAlert = useCallback((alertInput: Omit<MissionAlert, 'id' | 'timestamp' | 'acknowledged' | 'resolved'>) => {
    setAlerts((prev) => {
      // Prevent exact duplicate active alerts
      const isDuplicate = prev.some(
        (a) => !a.resolved && a.message === alertInput.message && a.severity === alertInput.severity
      );
      if (isDuplicate) return prev;

      const newAlert: MissionAlert = {
        ...alertInput,
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        acknowledged: false,
        resolved: false,
      };
      
      // Prepend so newest is first
      return [newAlert, ...prev].slice(0, 100); // Keep last 100 alerts
    });
  }, []);

  const acknowledgeAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)));
  }, []);

  const resolveAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, resolved: true, acknowledged: true } : a)));
  }, []);

  const unresolvedCount = alerts.filter((a) => !a.resolved).length;

  return (
    <AlertContext.Provider value={{ alerts, addAlert, acknowledgeAlert, resolveAlert, unresolvedCount }}>
      {children}
    </AlertContext.Provider>
  );
}

export function useAlerts(): AlertContextValue {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlerts must be used within an AlertProvider');
  }
  return context;
}
