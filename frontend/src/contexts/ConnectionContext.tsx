import React, { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

export type ConnectionState = 'Connected' | 'Connecting' | 'Reconnecting' | 'Offline' | 'Demo Mode' | 'Empty Mission' | 'Loading';

interface ConnectionContextValue {
  connectionState: ConnectionState;
  setConnectionState: (state: ConnectionState) => void;
}

const ConnectionContext = createContext<ConnectionContextValue | null>(null);

export function ConnectionProvider({ children }: { children: ReactNode }) {
  const [connectionState, setConnectionState] = useState<ConnectionState>('Connecting');

  const handleSetConnectionState = useCallback((state: ConnectionState) => {
    setConnectionState(state);
  }, []);

  return (
    <ConnectionContext.Provider value={{ connectionState, setConnectionState: handleSetConnectionState }}>
      {children}
    </ConnectionContext.Provider>
  );
}

export function useConnection(): ConnectionContextValue {
  const context = useContext(ConnectionContext);
  if (!context) {
    throw new Error('useConnection must be used within a ConnectionProvider');
  }
  return context;
}
