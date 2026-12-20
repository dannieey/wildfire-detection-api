import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { toEventParams, useApi } from '../lib/hooks.js';
import { fmtDate, fmtDuration, fmtInt, fmtNum, PRIORITY_COLORS, shortRegion } from '../lib/format.js';
import Filters from '../components/Filters.jsx';

const COLS = [
  { key: 'event_id', label: 'Event', sortable: false },
  { key: 'region', label: 'Region', sortable: false },
  { key: 'start_time', label: 'Start', sortable: true },
  { key: 'duration_hours', label: 'Duration', sortable: true },
  { key: 'n_detections', label: 'Detections', sortable: true },
  { key: 'area_km2', label: 'Area (km²)', sortable: true },
  { key: 'max_frp', label: 'Max FRP (MW)', sortable: true },
  { key: 'priority', label: 'Priority', sortable: false },
];
const PAGE = 20;

export default function EventsPage({ dataset, meta, filters, setFilters, openEvent }) {
  const [sort, setSort] = useState('-n_detections');
  const [page, setPage] = useState(0);
  const params = toEventParams(dataset, filters);
  const res = useApi(() => api.events({ ...params, sort, limit: 5000 }), [JSON.stringify(params), sort]);
  useEffect(() => setPage(0), [JSON.stringify(params), sort]);

  const rows = res.data?.features?.map((f) => f.properties) || [];
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const view = rows.slice(page * PAGE, page * PAGE + PAGE);
  const toggle = (k) => setSort(sort === `-${k}` ? k : `-${k}`);
  const exportParams = { ...params };

  return (
    <div className="page">
      <div className="card"><Filters meta={meta} filters={filters} setFilters={setFilters} /></div>
      <div className="card">
        <div className="card-head">
          <div>
            <h3>Candidate events</h3>
            <p className="muted">{res.loading ? 'Loading…' : `${fmtInt(rows.length)} events${rows.length === 5000 ? ' (first 5,000 shown, refine the filters)' : ''} · click a row to open it on the map`}</p>
          </div>
          <div className="actions">
            <a className="btn" href={api.exportUrl('csv', exportParams)}>↓ Export CSV</a>
            <a className="btn" href={api.exportUrl('geojson', exportParams)}>↓ Export GeoJSON</a>
          </div>
        </div>
        {res.error && <div className="banner error">{res.error.message}</div>}
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                {COLS.map((c) => (
                  <th key={c.key} className={c.sortable ? 'sortable' : ''} onClick={() => c.sortable && toggle(c.key)}>
                    {c.label}{sort === `-${c.key}` ? ' ↓' : sort === c.key ? ' ↑' : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {view.map((r) => (
                <tr key={r.event_id} onClick={() => openEvent(r.event_id)}>
                  <td className="mono">{r.event_id}</td>
                  <td>{shortRegion(r.region)}</td>
                  <td>{fmtDate(r.start_time)}</td>
                  <td>{fmtDuration(r.duration_hours)}</td>
                  <td className="num">{fmtInt(r.n_detections)}</td>
                  <td className="num">{fmtNum(r.area_km2, 1)}</td>
                  <td className="num">{fmtNum(r.max_frp, 1)}</td>
                  <td><span className="pill" style={{ background: PRIORITY_COLORS[r.priority] }}>{r.priority}</span></td>
                </tr>
              ))}
              {!res.loading && !view.length && <tr><td colSpan={COLS.length} className="muted center">No events match the filters.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="pager">
          <button className="btn ghost" disabled={page === 0} onClick={() => setPage(page - 1)}>← Previous</button>
          <span>Page {page + 1} of {pages}</span>
          <button className="btn ghost" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next →</button>
        </div>
      </div>
    </div>
  );
}
