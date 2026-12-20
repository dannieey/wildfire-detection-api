import { shortRegion } from '../lib/format.js';

export default function Filters({ meta, filters, setFilters, showPriority = true, showPersistent = true, compact = false }) {
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const reset = () => setFilters({
    start: meta.period_start.slice(0, 10), end: meta.period_end.slice(0, 10), sensor: '', region: '', minPriority: '', hidePersistent: true,
  });
  return (
    <div className={`filters ${compact ? 'compact' : ''}`}>
      <label>From<input type="date" value={filters.start} min={meta.period_start.slice(0, 10)} max={filters.end} onChange={set('start')} /></label>
      <label>To<input type="date" value={filters.end} min={filters.start} max={meta.period_end.slice(0, 10)} onChange={set('end')} /></label>
      <label>Satellite
        <select value={filters.sensor} onChange={set('sensor')}>
          <option value="">All sensors</option>
          {meta.sensors.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
      <label>Region
        <select value={filters.region} onChange={set('region')}>
          <option value="">All of Kazakhstan</option>
          {meta.regions.map((r) => <option key={r} value={r}>{shortRegion(r)}</option>)}
        </select>
      </label>
      {showPriority && (
        <label>Priority
          <select value={filters.minPriority} onChange={set('minPriority')}>
            <option value="">All</option>
            <option value="medium">Medium and high</option>
            <option value="high">High only</option>
          </select>
        </label>
      )}
      {showPersistent && (
        <label className="check"><input type="checkbox" checked={filters.hidePersistent} onChange={set('hidePersistent')} />Hide persistent hotspots</label>
      )}
      <button className="btn ghost" onClick={reset}>Reset</button>
    </div>
  );
}
