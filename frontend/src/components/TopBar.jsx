import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { fmtDate, fmtInt } from '../lib/format.js';

export default function TopBar({ page, dataset, setDataset, datasets, meta, health, onRefreshed }) {
  const [refresh, setRefresh] = useState({ state: 'idle', message: '' });
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);

  const start = async () => {
    setRefresh({ state: 'running', message: 'Downloading the last 3 days from NASA FIRMS…' });
    try {
      await api.refresh(3);
      timer.current = setInterval(async () => {
        try {
          const st = await api.refreshStatus();
          if (st.running) return;
          clearInterval(timer.current);
          if (st.last_error) setRefresh({ state: 'error', message: `Refresh failed: ${st.last_error}` });
          else {
            const n = st.last_result?.n_events ?? 0;
            setRefresh({ state: 'done', message: `Live data updated: ${fmtInt(n)} events in the last 3 days` });
            onRefreshed();
          }
        } catch (e) {
          clearInterval(timer.current);
          setRefresh({ state: 'error', message: e.message });
        }
      }, 2500);
    } catch (e) {
      setRefresh({ state: 'error', message: e.message });
    }
  };

  const options = datasets.length ? datasets : [{ dataset }];
  const label = (d) => (d === 'live' ? 'Live (last days)' : d === 'kz_2025' ? 'Kazakhstan 2025 archive' : d);

  return (
    <header className="topbar">
      <div>
        <h1>{page}</h1>
        {meta && (
          <p className="sub">
            {fmtDate(meta.period_start)} – {fmtDate(meta.period_end)} · {fmtInt(meta.n_detections)} detections · {fmtInt(meta.n_events)} candidate events
          </p>
        )}
      </div>
      <div className="topbar-actions">
        <span className={`status-dot ${health.error ? 'down' : health.data ? 'up' : ''}`} title={health.error ? 'Backend offline' : 'Backend online'} />
        <select value={dataset} onChange={(e) => setDataset(e.target.value)} aria-label="Dataset">
          {options.map((d) => <option key={d.dataset} value={d.dataset}>{label(d.dataset)}</option>)}
        </select>
        <button className="btn primary" onClick={start} disabled={refresh.state === 'running'}>
          {refresh.state === 'running' ? <span className="spinner" /> : '⟳'} Refresh from NASA
        </button>
      </div>
      {refresh.state !== 'idle' && (
        <div className={`toast ${refresh.state}`} onClick={() => refresh.state !== 'running' && setRefresh({ state: 'idle', message: '' })}>
          {refresh.message}
        </div>
      )}
    </header>
  );
}
