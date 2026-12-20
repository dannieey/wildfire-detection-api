import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { api } from '../lib/api.js';
import { toEventParams, toParams, useApi } from '../lib/hooks.js';
import { fmtDate, fmtInt, PRIORITY_COLORS } from '../lib/format.js';
import Filters from '../components/Filters.jsx';
import Kpis from '../components/Kpis.jsx';
import EventDrawer from '../components/EventDrawer.jsx';

const BASEMAP = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';
const EMPTY = { type: 'FeatureCollection', features: [] };
const KZ_BOUNDS = [[46.4, 40.5], [87.4, 55.5]];

export default function MapPage({ dataset, meta, filters, setFilters, selectedId, setSelectedId, reloadKey }) {
  const box = useRef(null);
  const map = useRef(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState('events'); // events | raw
  const [outlines, setOutlines] = useState(false);
  const [mapError, setMapError] = useState(null);

  const ep = toEventParams(dataset, filters);
  const key = JSON.stringify(ep) + reloadKey;
  const summary = useApi(() => api.summary(toParams(dataset, filters)), [JSON.stringify(toParams(dataset, filters)), reloadKey]);
  const events = useApi(() => api.events(ep), [key]);
  const hulls = useApi(() => api.events({ ...ep, geometry: 'hull' }), [key], { enabled: outlines });
  const raw = useApi(() => api.detections({ ...toParams(dataset, filters), limit: 50000 }), [JSON.stringify(toParams(dataset, filters)), reloadKey], { enabled: mode === 'raw' });
  const detail = useApi(() => api.event(selectedId, { dataset }), [selectedId, dataset], { enabled: !!selectedId });

  // ---- map init
  useEffect(() => {
    const m = new maplibregl.Map({ container: box.current, style: BASEMAP, bounds: KZ_BOUNDS, fitBoundsOptions: { padding: 30 }, attributionControl: { compact: true } });
    map.current = m;
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    m.on('error', (e) => { if (!m.isStyleLoaded()) setMapError('Basemap could not be loaded. Check the internet connection.'); console.warn(e?.error); });
    m.on('load', () => {
      m.addSource('events', { type: 'geojson', data: EMPTY });
      m.addSource('hulls', { type: 'geojson', data: EMPTY });
      m.addSource('raw', { type: 'geojson', data: EMPTY });
      m.addSource('sel-hull', { type: 'geojson', data: EMPTY });
      m.addSource('sel-points', { type: 'geojson', data: EMPTY });
      const prio = ['match', ['get', 'priority'], 'high', PRIORITY_COLORS.high, 'medium', PRIORITY_COLORS.medium, PRIORITY_COLORS.low];
      m.addLayer({ id: 'hulls-fill', type: 'fill', source: 'hulls', filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': prio, 'fill-opacity': 0.18 } });
      m.addLayer({ id: 'hulls-line', type: 'line', source: 'hulls', filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'line-color': prio, 'line-width': 1 } });
      m.addLayer({ id: 'raw', type: 'circle', source: 'raw', paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 1.4, 9, 3.5],
        'circle-color': ['case', ['==', ['get', 'event_id'], null], '#9aa4ad', '#ff6b2c'], 'circle-opacity': 0.75 } });
      m.addLayer({ id: 'events', type: 'circle', source: 'events', paint: {
        'circle-color': prio,
        'circle-radius': ['interpolate', ['linear'], ['zoom'],
          4, ['interpolate', ['linear'], ['get', 'n_detections'], 2, 1.6, 20, 3, 100, 5, 500, 8, 1800, 12],
          8, ['interpolate', ['linear'], ['get', 'n_detections'], 2, 4, 20, 7, 100, 11, 500, 17, 1800, 26]],
        'circle-opacity': 0.8, 'circle-stroke-color': '#1c1916', 'circle-stroke-width': 0.6 } });
      m.addLayer({ id: 'sel-hull-fill', type: 'fill', source: 'sel-hull', paint: { 'fill-color': '#ffd166', 'fill-opacity': 0.15 } });
      m.addLayer({ id: 'sel-hull-line', type: 'line', source: 'sel-hull', paint: { 'line-color': '#ffd166', 'line-width': 2.5 } });
      m.addLayer({ id: 'sel-points', type: 'circle', source: 'sel-points', paint: { 'circle-radius': 3, 'circle-color': '#ffd166', 'circle-opacity': 0.9 } });
      m.resize();
      m.fitBounds(KZ_BOUNDS, { padding: { top: 40, bottom: 40, left: 260, right: 40 }, duration: 0 });
      setReady(true);
    });
    const ro = new ResizeObserver(() => m.resize());
    ro.observe(box.current);

    const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: 'map-tip' });
    const hover = (e) => {
      const p = e.features[0].properties;
      m.getCanvas().style.cursor = 'pointer';
      const html = p.n_detections
        ? `<strong>${p.event_id}</strong><br/>${fmtDate(p.start_time)} · ${fmtInt(p.n_detections)} detections<br/><em>${p.priority} priority</em>`
        : `<strong>${p.sensor} detection</strong><br/>${fmtDate(p.acq_datetime)} · FRP ${p.frp ?? '–'} MW<br/>${p.event_id && p.event_id !== 'null' ? p.event_id : 'isolated'}`;
      popup.setLngLat(e.lngLat).setHTML(html).addTo(m);
    };
    const leave = () => { m.getCanvas().style.cursor = ''; popup.remove(); };
    ['events', 'raw'].forEach((id) => { m.on('mousemove', id, hover); m.on('mouseleave', id, leave); });
    m.on('click', 'events', (e) => setSelectedId(e.features[0].properties.event_id));
    m.on('click', 'raw', (e) => { const id = e.features[0].properties.event_id; if (id && id !== 'null') setSelectedId(id); });
    return () => { ro.disconnect(); m.remove(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- data -> sources
  const setData = (id, data) => { if (ready) map.current.getSource(id)?.setData(data || EMPTY); };
  useEffect(() => { setData('events', mode === 'events' ? events.data : EMPTY); }, [ready, events.data, mode]);
  useEffect(() => { setData('raw', mode === 'raw' ? raw.data : EMPTY); }, [ready, raw.data, mode]);
  useEffect(() => { setData('hulls', outlines ? hulls.data : EMPTY); }, [ready, hulls.data, outlines]);
  useEffect(() => {
    if (!ready) return;
    const ev = selectedId && detail.data?.event;
    setData('sel-hull', ev?.hull ? { type: 'Feature', geometry: { type: 'Polygon', coordinates: [ev.hull] } } : EMPTY);
    setData('sel-points', ev ? detail.data.detections : EMPTY);
    if (ev?.bbox) map.current.fitBounds([[ev.bbox[0], ev.bbox[1]], [ev.bbox[2], ev.bbox[3]]], { padding: { top: 80, bottom: 80, left: 80, right: 440 }, maxZoom: 11, duration: 900 });
  }, [ready, detail.data, selectedId]);

  const loading = events.loading || (mode === 'raw' && raw.loading) || (outlines && hulls.loading);
  const nEvents = events.data?.features?.length ?? 0;

  return (
    <div className="map-page">
      <Kpis summary={summary.data} loading={summary.loading} />
      <div className="map-shell">
        <div ref={box} className="map" />
        {mapError && <div className="map-error">{mapError}</div>}

        <div className="map-panel filters-panel">
          <h3>Filters</h3>
          <Filters meta={meta} filters={filters} setFilters={setFilters} compact />
        </div>

        <div className="map-panel layer-panel">
          <div className="segmented">
            <button className={mode === 'events' ? 'on' : ''} onClick={() => setMode('events')}>Clustered events</button>
            <button className={mode === 'raw' ? 'on' : ''} onClick={() => setMode('raw')}>Raw points</button>
          </div>
          <label className="check"><input type="checkbox" checked={outlines} onChange={(e) => setOutlines(e.target.checked)} />Event outlines</label>
          <div className="layer-info">
            {loading ? <span className="spinner" /> : null}
            {mode === 'events' && !events.loading && `${fmtInt(nEvents)} events shown`}
            {mode === 'raw' && raw.data && `${fmtInt(raw.data.features.length)} of ${fmtInt(raw.data.total)} detections${raw.data.truncated ? ' (narrow the dates to see all)' : ''}`}
          </div>
        </div>

        <div className="map-panel legend-panel">
          {mode === 'events' ? (
            <>
              <strong>Event priority</strong>
              {['high', 'medium', 'low'].map((p) => <span key={p}><i style={{ background: PRIORITY_COLORS[p] }} />{p[0].toUpperCase() + p.slice(1)}</span>)}
              <small>Circle size: number of detections</small>
            </>
          ) : (
            <>
              <strong>Raw detections</strong>
              <span><i style={{ background: '#ff6b2c' }} />Part of an event</span>
              <span><i style={{ background: '#9aa4ad' }} />Isolated</span>
            </>
          )}
        </div>

        {selectedId && <EventDrawer state={detail} onClose={() => setSelectedId(null)} />}
      </div>
    </div>
  );
}
