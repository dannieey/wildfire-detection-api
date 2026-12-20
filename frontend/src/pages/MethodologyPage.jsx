import { api } from '../lib/api.js';
import { useApi } from '../lib/hooks.js';
import { fmtInt, fmtNum, fmtP, fmtPct } from '../lib/format.js';
import { BarChart } from '../components/Charts.jsx';

const STEPS = [
  ['Collect', 'NASA FIRMS archives (VIIRS NOAA-20, Suomi NPP, MODIS) or the live Area API'],
  ['Clean', 'Remove static sources (gas flares, volcanoes, offshore), low confidence and points outside Kazakhstan'],
  ['Group', 'Spatiotemporal DBSCAN: neighbours within 3 km and 2 days, at least 2 detections per event'],
  ['Describe', 'Hull area, duration, fire radiative power, priority, status, persistent-hotspot flag'],
  ['Show', 'REST API (FastAPI, GeoJSON) and this web map'],
];

export default function MethodologyPage({ dataset }) {
  const res = useApi(() => api.evaluation({ dataset }), [dataset]);
  if (res.loading) return <div className="loading-page">Loading evaluation…</div>;
  if (res.error) return <div className="page"><div className="banner error">{res.error.message}</div></div>;
  const ev = res.data.evaluation || {};
  const q = res.data.quality || {};
  const h1 = ev.h1_cross_sensor;
  const h2 = ev.h2_temporal_vs_spatial;
  const sens = ev.sensitivity_viirs || [];
  const prm = ev.params || {};

  return (
    <div className="page">
      <div className="card">
        <h3>How PyroScope works</h3>
        <div className="steps">
          {STEPS.map(([t, d], i) => (
            <div key={t} className="step"><span className="step-n">{i + 1}</span><strong>{t}</strong><p>{d}</p></div>
          ))}
        </div>
        <p className="muted">Parameters: spatial threshold {prm.eps_km} km · temporal threshold {prm.eps_days} days · minimum {prm.min_samples} detections per event.</p>
      </div>

      <div className="grid-2">
        {Object.entries(q).map(([sensor, s]) => (
          <div className="card" key={sensor}>
            <h3>Data cleaning: {sensor}</h3>
            <table className="data compact">
              <thead><tr><th>Step</th><th className="num">Removed</th><th className="num">Remaining</th></tr></thead>
              <tbody>
                <tr><td>Raw records</td><td className="num">–</td><td className="num">{fmtInt(s.raw_rows)}</td></tr>
                {s.steps.filter((x) => x.removed > 0).map((x) => (
                  <tr key={x.rule}><td>{x.rule.split(' (')[0].replace(/^./, (c) => c.toUpperCase())}</td><td className="num">{fmtInt(x.removed)}</td><td className="num">{fmtInt(x.remaining)}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="muted small">{fmtNum(s.retention_pct, 1)}% of raw records retained before the national-border check.</p>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {h1 && (
          <div className="card hypo">
            <span className={`verdict ${h1['reject_h0_at_0.05'] ? 'yes' : 'no'}`}>{h1['reject_h0_at_0.05'] ? 'H1 supported' : 'H1 not supported'}</span>
            <h3>H1 · Cross-sensor confirmation</h3>
            <p>Are clustered VIIRS events confirmed by MODIS (within {h1.match_km} km and ±{h1.match_days} day) more often than isolated detections?</p>
            <div className="big-pair">
              <div><strong className="accent">{fmtPct(h1.event_confirmation_rate)}</strong><span>events confirmed</span></div>
              <div><strong>{fmtPct(h1.isolated_confirmation_rate)}</strong><span>isolated detections confirmed</span></div>
            </div>
            <p className="stats">χ² = {fmtNum(h1.chi2, 1)}, df = {h1.dof}, {fmtP(h1.p_value)} · odds ratio {fmtNum(h1.odds_ratio, 2)} · Cramér's V {fmtNum(h1.cramers_v, 2)}</p>
            {h1.by_size_bin && (
              <BarChart width={480} height={200} valueFormat={(v) => `${Math.round(v)}%`} labels={h1.by_size_bin.map((b) => b.size_bin)}
                series={[{ name: 'Confirmed by MODIS', color: '#ff6b2c', values: h1.by_size_bin.map((b) => b.confirmation_rate * 100) }]} />
            )}
            <p className="muted small">Robustness check: the advantage is explained by aggregating more detections per event, not by clustering selecting more reliable points.</p>
          </div>
        )}
        {h2 && (
          <div className="card hypo">
            <span className={`verdict ${h2['reject_h0_at_0.05'] ? 'yes' : 'no'}`}>{h2['reject_h0_at_0.05'] ? 'H2 supported' : 'H2 not supported'}</span>
            <h3>H2 · Temporal coherence</h3>
            <p>Does a temporal limit produce shorter, coherent events than spatial-only clustering?</p>
            <div className="big-pair">
              <div><strong>{fmtPct(h2.spatial_only.share_events_over_7_days)}</strong><span>events longer than 7 days, spatial-only</span></div>
              <div><strong className="accent">{fmtPct(h2.spatiotemporal.share_events_over_7_days)}</strong><span>with the {h2.params.eps_days}-day limit</span></div>
            </div>
            <p className="stats">One-sided Mann-Whitney U = {fmtInt(Math.round(h2.mann_whitney_u))}, {fmtP(h2.p_value)}</p>
            <table className="data compact">
              <thead><tr><th>Metric</th><th className="num">Spatial-only</th><th className="num">Spatiotemporal</th></tr></thead>
              <tbody>
                {[['Candidate events', 'n_events', fmtInt], ['Isolated detections', 'n_isolated', fmtInt], ['Items to review', 'review_items', fmtInt],
                  ['Reduction vs raw points', 'reduction_pct', (v) => `${fmtNum(v, 1)}%`], ['90th-percentile duration (h)', 'p90_duration_hours', (v) => fmtNum(v, 1)],
                  ['Persistent-hotspot events', 'n_persistent_hotspots', fmtInt]].map(([l, k, f]) => (
                  <tr key={k}><td>{l}</td><td className="num">{f(h2.spatial_only[k])}</td><td className="num">{f(h2.spatiotemporal[k])}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {sens.length > 0 && (
        <div className="card">
          <h3>Parameter sensitivity (VIIRS)</h3>
          <p className="muted">Reduction in review items and share of events longer than 7 days for each parameter setting.</p>
          <div className="table-wrap">
            <table className="data compact">
              <thead><tr><th>Spatial (km)</th><th>Temporal (days)</th><th className="num">Events</th><th className="num">Isolated</th><th className="num">Reduction</th><th className="num">Events &gt; 7 days</th></tr></thead>
              <tbody>
                {sens.map((r) => (
                  <tr key={`${r.eps_km}-${r.eps_days}`} className={r.eps_km === prm.eps_km && r.eps_days === prm.eps_days ? 'selected' : ''}>
                    <td>{r.eps_km}</td><td>{r.eps_days}</td><td className="num">{fmtInt(r.n_events)}</td><td className="num">{fmtInt(r.n_isolated)}</td>
                    <td className="num">{fmtNum(r.reduction_pct, 1)}%</td><td className="num">{fmtPct(r.share_events_over_7_days, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
