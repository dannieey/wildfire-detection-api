import { useCallback, useEffect, useState } from 'react';
import { api } from './lib/api.js';
import { useApi } from './lib/hooks.js';
import TopBar from './components/TopBar.jsx';
import MapPage from './pages/MapPage.jsx';
import EventsPage from './pages/EventsPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';
import MethodologyPage from './pages/MethodologyPage.jsx';

const PAGES = [
  { id: 'map', label: 'Map', icon: '◉' },
  { id: 'events', label: 'Events', icon: '☰' },
  { id: 'analytics', label: 'Analytics', icon: '▥' },
  { id: 'methodology', label: 'Methodology', icon: '∑' },
];

const DEFAULT_FILTERS = { start: '', end: '', sensor: '', region: '', minPriority: '', hidePersistent: true };

function pageFromHash() {
  const h = window.location.hash.replace('#/', '').split('?')[0];
  return PAGES.some((p) => p.id === h) ? h : 'map';
}

export default function App() {
  const [page, setPage] = useState(pageFromHash());
  const [dataset, setDataset] = useState('kz_2025');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [selectedId, setSelectedId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const go = (id) => { window.location.hash = `#/${id}`; };

  const health = useApi(() => api.health(), [reloadKey]);
  const datasets = useApi(() => api.datasets(), [reloadKey]);
  const meta = useApi(() => api.meta({ dataset }), [dataset, reloadKey]);

  // Reset period to the dataset's period when the dataset changes
  useEffect(() => {
    if (meta.data?.period_start) {
      setFilters((f) => ({ ...f, start: meta.data.period_start.slice(0, 10), end: meta.data.period_end.slice(0, 10), region: '' }));
    }
  }, [meta.data?.dataset, meta.data?.generated_at]);

  const openEvent = useCallback((id) => { setSelectedId(id); go('map'); }, []);
  const ready = !!meta.data && !!filters.start;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">🔥</div>
          <div><strong>PyroScope</strong><span>Wildfire event monitor</span></div>
        </div>
        <nav>
          {PAGES.map((p) => (
            <button key={p.id} className={page === p.id ? 'active' : ''} onClick={() => go(p.id)}>
              <span className="nav-icon">{p.icon}</span>{p.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <p>Data: NASA FIRMS (MODIS, VIIRS)</p>
          <p>Research prototype, not an official emergency alert system.</p>
        </div>
      </aside>

      <main className="main">
        <TopBar
          page={PAGES.find((p) => p.id === page)?.label}
          dataset={dataset}
          setDataset={(d) => { setSelectedId(null); setDataset(d); }}
          datasets={datasets.data || []}
          meta={meta.data}
          health={health}
          onRefreshed={() => { setDataset('live'); setReloadKey((k) => k + 1); }}
        />
        {health.error && (
          <div className="banner error">
            Backend is not reachable. Start it with <code>uvicorn src.api.app:app --reload --port 8000</code> and reload this page.
          </div>
        )}
        {meta.error && !health.error && (
          <div className="banner error">Dataset “{dataset}” is not available: {meta.error.message}</div>
        )}
        {ready && page === 'map' && (
          <MapPage dataset={dataset} meta={meta.data} filters={filters} setFilters={setFilters}
            selectedId={selectedId} setSelectedId={setSelectedId} reloadKey={reloadKey} />
        )}
        {ready && page === 'events' && <EventsPage dataset={dataset} meta={meta.data} filters={filters} setFilters={setFilters} openEvent={openEvent} />}
        {ready && page === 'analytics' && <AnalyticsPage dataset={dataset} meta={meta.data} filters={filters} setFilters={setFilters} />}
        {ready && page === 'methodology' && <MethodologyPage dataset={dataset} />}
        {!ready && !health.error && !meta.error && <div className="loading-page">Loading dataset…</div>}
      </main>
    </div>
  );
}
