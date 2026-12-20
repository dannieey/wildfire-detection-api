import { fmtDate, fmtDateTime, fmtDuration, fmtInt, fmtNum, fmtPct, PRIORITY_COLORS, shortRegion } from '../lib/format.js';
import { BarChart } from './Charts.jsx';

export default function EventDrawer({ state, onClose }) {
  const ev = state.data?.event;
  return (
    <aside className="drawer">
      <button className="drawer-close" onClick={onClose} aria-label="Close">×</button>
      {state.loading && <div className="drawer-loading"><span className="spinner" /> Loading event…</div>}
      {state.error && <div className="banner error">{state.error.message}</div>}
      {ev && (
        <>
          <div className="drawer-head">
            <span className="pill" style={{ background: PRIORITY_COLORS[ev.priority] }}>{ev.priority} priority</span>
            <span className={`pill outline ${ev.status}`}>{ev.status}</span>
            {ev.persistent_hotspot && <span className="pill outline warn">persistent hotspot</span>}
          </div>
          <h2>{shortRegion(ev.region)} candidate event</h2>
          <p className="muted">{ev.event_id} · {ev.sensor} · started {fmtDateTime(ev.start_time)}</p>

          <div className="stat-grid">
            <div><span>Area</span><strong>{fmtNum(ev.area_km2, 1)} km²</strong></div>
            <div><span>Duration</span><strong>{fmtDuration(ev.duration_hours)}</strong></div>
            <div><span>Detections</span><strong>{fmtInt(ev.n_detections)}</strong></div>
            <div><span>Max FRP</span><strong>{fmtNum(ev.max_frp, 1)} MW</strong></div>
            <div><span>Total FRP</span><strong>{fmtInt(Math.round(ev.sum_frp || 0))} MW</strong></div>
            <div><span>Night detections</span><strong>{fmtPct(ev.n_night / Math.max(ev.n_detections, 1), 0)}</strong></div>
            <div><span>Days observed</span><strong>{fmtInt(ev.n_overpass_days)}</strong></div>
            <div><span>High confidence</span><strong>{fmtPct(ev.share_high_confidence, 0)}</strong></div>
          </div>

          <h3>Daily activity</h3>
          {ev.daily?.length > 1 ? (
            <BarChart width={360} height={170} labels={ev.daily.map((d) => fmtDate(d.date).slice(0, 6))} series={[{ name: 'Detections', color: '#ff6b2c', values: ev.daily.map((d) => d.detections) }]} />
          ) : (
            <p className="muted">All detections were acquired on {fmtDate(ev.start_time)}.</p>
          )}

          <table className="mini">
            <tbody>
              <tr><td>First detection</td><td>{fmtDateTime(ev.start_time)}</td></tr>
              <tr><td>Last detection</td><td>{fmtDateTime(ev.end_time)}</td></tr>
              <tr><td>Centre</td><td>{fmtNum(ev.centroid_lat, 3)}° N, {fmtNum(ev.centroid_lon, 3)}° E</td></tr>
              <tr><td>Extent</td><td>{fmtNum(ev.max_extent_km, 1)} km</td></tr>
            </tbody>
          </table>
          <p className="disclaimer">Candidate event derived from satellite thermal anomalies (NASA FIRMS). It is not a confirmed fire report.</p>
        </>
      )}
    </aside>
  );
}
