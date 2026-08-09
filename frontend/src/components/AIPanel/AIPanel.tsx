import React, { useState, useRef, useEffect } from 'react';
import { 
  Brain, 
  Loader, 
  Satellite, 
  Radio, 
  Battery, 
  Signal, 
  Globe, 
  AlertTriangle, 
  AlertOctagon, 
  CheckCircle2, 
  Zap, 
  Heart 
} from 'lucide-react';
import { useAI } from '@/contexts/AIContext';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { MissionCopilot } from '@/ai/Copilot/MissionCopilot';
import { CopilotResponse } from '@/ai/Models/interfaces';
import { Drawer } from '@/components/ui';
import './AIPanel.css';

interface AIPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const AIPanel: React.FC<AIPanelProps> = ({ isOpen, onClose }) => {
  const { intelligence } = useAI();
  const { telemetry, digitalTwin } = useTelemetry();
  
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<(CopilotResponse | { type: 'user', text: string })[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, isThinking]);

  const processQuery = (userQuery: string) => {
    if (!userQuery || !intelligence || !telemetry) return;

    setChatHistory(prev => [...prev, { type: 'user', text: userQuery }]);
    setIsThinking(true);

    const response = MissionCopilot.respond(userQuery, intelligence, telemetry, digitalTwin);
    
    // Simulate brief operational analysis delay (600ms)
    setTimeout(() => {
      setIsThinking(false);
      setChatHistory(prev => [...prev, response]);
    }, 600);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isThinking) return;

    const query = chatInput.trim();
    setChatInput('');
    processQuery(query);
  };

  const handleQuickPrompt = (promptText: string) => {
    if (isThinking) return;
    processQuery(promptText);
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'var(--color-accent-green)';
    if (score >= 70) return 'var(--color-accent-blue)';
    if (score >= 50) return 'var(--color-accent-amber)';
    return 'var(--color-accent-red)';
  };

  const renderCopilotResponse = (resp: CopilotResponse, key: number) => {
    const isCritical = resp.severity === 'CRITICAL';
    const isWarning = resp.severity === 'WARNING';
    
    const statusColor = isCritical 
      ? 'var(--color-accent-red)' 
      : isWarning 
      ? 'var(--color-accent-amber)' 
      : 'var(--color-accent-green)';

    const statusBg = isCritical 
      ? 'rgba(255, 68, 102, 0.08)' 
      : isWarning 
      ? 'rgba(255, 170, 0, 0.08)' 
      : 'rgba(0, 230, 153, 0.08)';

    return (
      <div key={key} className={`ai-chat-msg copilot-msg severity-${resp.severity.toLowerCase()}`}>
        {/* 1. Status Header */}
        <div className="copilot-card-header" style={{ borderBottomColor: statusColor, background: statusBg }}>
          <div className="copilot-severity-badge">
            <span className="severity-dot" style={{ background: statusColor, boxShadow: `0 0 8px ${statusColor}` }} />
            <span className="severity-title" style={{ color: statusColor }}>{resp.severity}</span>
          </div>
          <div className="copilot-status-summary">{resp.statusSummary}</div>
        </div>

        {/* 2. Telemetry Snapshot */}
        <div className="copilot-telemetry-snapshot">
          <div className="snapshot-title">LIVE TELEMETRY SNAPSHOT</div>
          <div className="snapshot-grid">
            <div className="snapshot-row"><span>Battery</span><span>{resp.telemetrySnapshot.battery}%</span></div>
            <div className="snapshot-row"><span>Health Score</span><span>{resp.telemetrySnapshot.healthScore} / 100</span></div>
            <div className="snapshot-row"><span>Signal Strength</span><span>{resp.telemetrySnapshot.signalStrength}%</span></div>
            <div className="snapshot-row"><span>Temperature</span><span>{resp.telemetrySnapshot.temperature}°C</span></div>
            <div className="snapshot-row"><span>Orbit</span><span>{resp.telemetrySnapshot.orbit}</span></div>
            <div className="snapshot-row"><span>Status</span><span style={{ color: statusColor }}>{resp.telemetrySnapshot.status}</span></div>
          </div>
        </div>

        {/* 3. Operational Assessment */}
        <div className="copilot-assessment">
          <span className="section-label">OPERATIONAL ASSESSMENT</span>
          <p className="assessment-text">{resp.conclusion}</p>
        </div>

        {/* 4. Technical Explanation */}
        <div className="copilot-reasoning-block">
          <span className="section-label">TECHNICAL EXPLANATION</span>
          <p className="reasoning-text">{resp.reasoning}</p>
        </div>

        {/* 5. Operator Recommendation Card */}
        {resp.recommendedAction && (
          <div className="copilot-recommendation-card" style={{ borderLeftColor: statusColor }}>
            <div className="rec-header">
              {isCritical ? (
                <AlertOctagon size={14} color="var(--color-accent-red)" />
              ) : isWarning ? (
                <AlertTriangle size={14} color="var(--color-accent-amber)" />
              ) : (
                <Satellite size={14} color="var(--color-accent-blue)" />
              )}
              <span className="rec-title">
                {isCritical || isWarning ? 'ACTION REQUIRED' : 'OPERATOR RECOMMENDATION'}
              </span>
            </div>
            <p className="rec-body">{resp.recommendedAction}</p>
          </div>
        )}

        {/* 6. Confidence Indicator */}
        <div className="copilot-confidence-bar">
          <span className="conf-label">Confidence</span>
          <div className="conf-track">
            <div className="conf-fill" style={{ width: `${resp.confidenceScore}%`, background: statusColor }} />
          </div>
          <span className="conf-value">{resp.confidenceScore}%</span>
        </div>
      </div>
    );
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Mission Intelligence" position="right" width="450px">

      <div className="ai-panel-content">
        {intelligence ? (
          <>
            {/* Health Score Section */}
            <section className="ai-section">
              <h3>AI Mission Score</h3>
              <div className="ai-score-display">
                <div 
                  className="ai-score-circle animate-pulse-glow"
                  style={{ borderColor: getScoreColor(intelligence.healthScore.score) }}
                >
                  <span className="ai-score-value">{intelligence.healthScore.score}</span>
                </div>
                <div className="ai-score-details">
                  <div className="ai-score-state" style={{ color: getScoreColor(intelligence.healthScore.score) }}>
                    {intelligence.healthScore.state.toUpperCase()}
                  </div>
                  <div className="ai-score-explanation">
                    {intelligence.healthScore.explanation}
                  </div>
                </div>
              </div>
            </section>

            {/* Predictions Section */}
            {intelligence.predictions.length > 0 && (
              <section className="ai-section">
                <h3>Predictive Forecasts</h3>
                <div className="ai-list">
                  {intelligence.predictions.map(p => (
                    <div key={p.id} className="ai-card">
                      <div className="ai-card-header">
                        <span className="ai-card-title">{p.metric.toUpperCase()}</span>
                        <span className="ai-card-confidence">{Math.round(p.confidence * 100)}% CONF</span>
                      </div>
                      <div className="ai-card-body">{p.explanation}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Recommendations Section */}
            {intelligence.recommendations.length > 0 && (
              <section className="ai-section">
                <h3>Operator Recommendations</h3>
                <div className="ai-list">
                  {intelligence.recommendations.map(r => (
                    <div key={r.id} className={`ai-card severity-${r.severity.toLowerCase()}`}>
                      <div className="ai-card-header">
                        <span className="ai-card-title">ACTION REQUIRED</span>
                      </div>
                      <div className="ai-card-body font-semibold">{r.action}</div>
                      <div className="ai-card-footer">{r.explanation}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Copilot Chat */}
            <section className="ai-section ai-copilot-section">
              <h3>Mission Copilot</h3>
              <div className="ai-chip-group">
                <button type="button" className="ai-chip-btn" onClick={() => handleQuickPrompt("What should I do next?")}>
                  <Satellite size={12} /> What should I do next?
                </button>
                <button type="button" className="ai-chip-btn" onClick={() => handleQuickPrompt("Is the satellite healthy?")}>
                  <Heart size={12} /> Is satellite healthy?
                </button>
                <button type="button" className="ai-chip-btn" onClick={() => handleQuickPrompt("Why is battery decreasing?")}>
                  <Zap size={12} /> Why is battery decreasing?
                </button>
                <button type="button" className="ai-chip-btn" onClick={() => handleQuickPrompt("Should I contact ground station?")}>
                  <Radio size={12} /> Contact ground station?
                </button>
                <button type="button" className="ai-chip-btn" onClick={() => handleQuickPrompt("What is the highest priority issue?")}>
                  <AlertTriangle size={12} /> Highest priority issue?
                </button>
              </div>

              <div className="ai-chat-window">
                {chatHistory.length === 0 && (
                  <div className="copilot-empty-state">
                    <div className="empty-state-header">
                      <Brain size={20} className="empty-state-icon" />
                      <h4>MISSION COPILOT READY</h4>
                    </div>

                    <div className="empty-state-section-label">CONNECTED SYSTEMS</div>
                    <div className="empty-state-systems">
                      <div className="system-tag"><CheckCircle2 size={13} color="var(--color-accent-green)" /> Live Telemetry</div>
                      <div className="system-tag"><CheckCircle2 size={13} color="var(--color-accent-green)" /> Digital Twin</div>
                      <div className="system-tag"><CheckCircle2 size={13} color="var(--color-accent-green)" /> AI Recommendation Engine</div>
                      <div className="system-tag"><CheckCircle2 size={13} color="var(--color-accent-green)" /> Mission Analytics</div>
                    </div>

                    <div className="empty-state-footer-text">
                      <p className="footer-title">Ready for operator commands.</p>
                      <p className="footer-subtitle">Use the quick actions above or type a custom mission query below.</p>
                    </div>
                  </div>
                )}
                
                {chatHistory.map((msg, i) => {
                  if ('type' in msg && msg.type === 'user') {
                    return <div key={i} className="ai-chat-msg user-msg">{msg.text}</div>;
                  }
                  return renderCopilotResponse(msg as CopilotResponse, i);
                })}

                {isThinking && (
                  <div className="ai-chat-msg copilot-msg copilot-thinking">
                    <Loader size={14} className="animate-spin" color="var(--color-accent-blue)" />
                    <span className="thinking-text">Analyzing telemetry & Digital Twin...</span>
                  </div>
                )}
                
                <div ref={chatEndRef} />
              </div>
              
              <form className="ai-chat-input-form" onSubmit={handleChatSubmit}>
                <input 
                  type="text" 
                  className="glass-input" 
                  placeholder="Ask copilot..." 
                  value={chatInput}
                  disabled={isThinking}
                  onChange={(e) => setChatInput(e.target.value)}
                />
                <button type="submit" className="glass-button ai-send-btn" disabled={isThinking}>Send</button>
              </form>
            </section>
          </>
        ) : (
          <div className="ai-loading">
            <div className="animate-pulse-glow" style={{width: 40, height: 40, borderRadius: '50%', background: 'var(--color-accent-blue)'}}></div>
            <p>Initializing Intelligence Engine...</p>
          </div>
        )}
      </div>
    </Drawer>
  );
};

export default AIPanel;
