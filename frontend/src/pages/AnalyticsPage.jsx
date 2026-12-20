import { useState } from 'react';
import { api } from '../lib/api.js';
import { toParams, useApi } from '../lib/hooks.js';
import { fmtInt, SENSOR_COLORS, shortRegion } from '../lib/format.js';
import Filters from '../components/Filters.jsx';
import Kpis from '../components/Kpis.jsx';
import { BarChart, HBar } from '../components/Charts.jsx';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function AnalyticsPage({ dataset, meta, filters, setFilters }) {
  const [freq, setFreq] = useState('M');
  const [metric, setMetric] = useState('detections');
  const p = toParams(dataset, filters);
  const k = JSON.stringify(p);
  const summary = useApi(() => api.summary(p), [k]);
  const ts = useApi(() => api.timeseries({ ...p, freq }), [k, freq]);
  const regions = useApi(() => api.regions({ dataset, start: p.start, end: p.end, sensor: p.sensor }), [k]);

  const periods = [...new Set((ts.data || []).map((r) => r.period))].sort();
  const sensors = ['VIIRS', 'MODIS'].filter((s) => meta.sensors.includes(s) && (!p.sensor || s === p.sensor));
  const label = (d) => (freq === 'M' ? MONTHS[Number(d.slice(5, 7)) - 1] : `${d.slice(8, 10)} ${MONTHS[Number(d.slice(5, 7)) - 1]}`);
  const series = sensors.map((s) => ({
    name: s, color: SENSOR_COLORS[s] || '#999',
    values: periods.map((d) => (ts.data || []).find((r) => r.period === d && r.sensor === s)?.[metric] || 0),
  }));
  const regs = (regions.data || []).filter((r) => r.region !== 'Unassigned');
  const maxDet = Math.max(1, ...regs.map((r) => r.detections));

  return (
    <div className="page">
      <div className="card"><Filters meta={meta} filters={filters} setFilters={setFilters} showPriority={false} showPersistent={false} /></div>
      <Kpis summary={summary.data} loading={summary.loading} />
      <div className="grid-2">
        <div className="card">
          <div className="card-head">
            <div>
              <h3>Fire activity over time</h3>
              <p className="muted">Cleaned satellite {metric === 'detections' ? 'detections' : metric === 'events' ? 'candidate events' : 'fire radiative power (MW)'} per {freq === 'M' ? 'month' : freq === 'W' ? 'week' : 'day'}</p>
            </div>
            <div className="actions">
              <div className="segmented small">
                {[['detections', 'Detections'], ['events', 'Events'], ['sum_frp', 'FRP']].map(([v, l]) => <button key={v} className={metric === v ? 'on' : ''} onClick={() => setMetric(v)}>{l}</button>)}
              </div>
              <div className="segmented small">
                {[['D', 'Day'], ['W', 'Week'], ['M', 'Month']].map(([v, l]) => <button key={v} className={freq === v ? 'on' : ''} onClick={() => setFreq(v)}>{l}</button>)}
              </div>
            </div>
          </div>
          {ts.loading ? <div className="chart-loading"><span className="spinner" /></div> : <BarChart labels={periods.map(label)} series={series} height={330} />}
        </div>

        <div className="card">
          <div className="card-head"><div><h3>Regions</h3><p className="muted">Ranked by cleaned detections</p></div></div>
          <table className="data compact">
            <thead><tr><th>Region</th><th>Detections</th><th className="num">Events</th><th className="num">High</th></tr></thead>
            <tbody>
              {regs.map((r) => (
                <tr key={r.region} className={filters.region === r.region ? 'selected' : ''} onClick={() => setFilters({ ...filters, region: filters.region === r.region ? '' : r.region })}>
                  <td>{shortRegion(r.region)}</td>
                  <td><div className="bar-cell"><HBar value={r.detections} max={maxDet} /><span>{fmtInt(r.detections)}</span></div></td>
                  <td className="num">{fmtInt(r.events)}</td>
                  <td className="num">{fmtInt(r.high_priority)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted small">Click a region to filter. Boundaries: geoBoundaries ADM1 (pre-2018 division).</p>
        </div>
      </div>
    </div>
  );
}
