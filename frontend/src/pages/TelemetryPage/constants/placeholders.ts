export const PLACEHOLDER_TEXT = {
  chartEmpty: 'Awaiting telemetry data for trend analysis...',
  chartPending: 'Chart integration pending DS-2 sprint delivery',
  noPacketSelected: 'Select a telemetry packet from the stream to inspect its contents',
  noTelemetry: 'Waiting for telemetry link to be established...',
  noAlerts: 'No active alerts — all systems nominal',
  aiAnalyzing: 'AI Intelligence Engine analyzing mission data...',
  noAIData: 'Insufficient telemetry history for AI analysis. Collecting data...',
  packetPlaceholder: 'Awaiting backend integration',
  emptyTimeline: 'No mission events recorded yet',
} as const;

export const SECTION_TITLES = {
  missionSnapshot: 'Mission Snapshot',
  telemetryStream: 'Live Telemetry Stream',
  historicalTrends: 'Historical Trends',
  subsystemHealth: 'Subsystem Health',
  activeAlerts: 'Active Alerts',
  aiIntelligence: 'AI Mission Intelligence',
  missionTimeline: 'Mission Timeline',
  packetInspector: 'Packet Inspector',
} as const;
