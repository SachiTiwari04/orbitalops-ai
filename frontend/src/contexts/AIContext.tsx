import React, { createContext, useContext, useState, useEffect, type ReactNode, useTransition, useRef } from 'react';
import { useTelemetry } from './TelemetryContext';
import { useAlerts } from './AlertContext';
import { AIEngine, AIEngineResult } from '@/ai/AIEngine';

interface AIContextValue {
  intelligence: AIEngineResult | null;
  isAnalyzing: boolean;
}

const AIContext = createContext<AIContextValue | null>(null);

export function AIProvider({ children }: { children: ReactNode }) {
  const { history, digitalTwin } = useTelemetry();
  const { addAlert } = useAlerts();
  const [intelligence, setIntelligence] = useState<AIEngineResult | null>(null);
  
  // Keep track of emitted anomaly IDs to prevent alert spam
  const emittedAnomaliesRef = useRef<Set<string>>(new Set());

  // React 18 transition to run AI calculations as non-blocking low-priority updates
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    // Only analyze if we have meaningful history
    if (history.length < 5) return;

    startTransition(() => {
      const result = AIEngine.analyze(history, digitalTwin);
      setIntelligence(result);

      // Emit Smart Alerts for new anomalies
      result.anomalies.forEach(anomaly => {
        // We use a simplified ID signature based on metric and severity to prevent continuous spam 
        // while the anomaly persists. Once the anomaly clears, it won't be in the result.
        // For production, a more sophisticated alert silencing logic should be used.
        const anomalySignature = `${anomaly.metric}-${anomaly.severity}`;
        
        if (!emittedAnomaliesRef.current.has(anomalySignature)) {
          emittedAnomaliesRef.current.add(anomalySignature);
          
          addAlert({
            severity: anomaly.severity,
            category: 'AI_INTELLIGENCE',
            source: 'AI Engine',
            message: `${anomaly.description}\nConfidence: ${Math.round(anomaly.confidence * 100)}%\nRecommendation: ${anomaly.recommendedAction}`
          });
        }
      });

      // Clear signatures if they are no longer active
      const activeSignatures = new Set(result.anomalies.map(a => `${a.metric}-${a.severity}`));
      for (const sig of emittedAnomaliesRef.current) {
        if (!activeSignatures.has(sig)) {
          emittedAnomaliesRef.current.delete(sig);
        }
      }
    });
  }, [history, digitalTwin, addAlert]);

  return (
    <AIContext.Provider value={{ intelligence, isAnalyzing: isPending }}>
      {children}
    </AIContext.Provider>
  );
}

export function useAI(): AIContextValue {
  const context = useContext(AIContext);
  if (!context) {
    throw new Error('useAI must be used within an AIProvider');
  }
  return context;
}
