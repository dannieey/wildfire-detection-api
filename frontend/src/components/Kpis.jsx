import { fmtDateTime, fmtInt } from '../lib/format.js';

export default function Kpis({ summary, loading }) {
  const s = summary || {};
  const items = [
    { label: 'Candidate events', value: fmtInt(s.detected_events), accent: true },
    { label: 'High-priority events', value: fmtInt(s.high_priority_events) },
    { label: 'Satellite detections', value: fmtInt(s.satellite_detections) },
    { label: 'Latest observation', value: s.latest_observation ? fmtDateTime(s.latest_observation) : '–', small: true },
  ];
  return (
    <div className={`kpis ${loading ? 'is-loading' : ''}`}>
      {items.map((k) => (
        <div key={k.label} className={`kpi ${k.accent ? 'accent' : ''}`}>
          <span>{k.label}</span>
          <strong className={k.small ? 'small' : ''}>{k.value}</strong>
        </div>
      ))}
    </div>
  );
}
