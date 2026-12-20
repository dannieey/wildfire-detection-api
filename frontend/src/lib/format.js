export const fmtInt = (v) => (v === null || v === undefined ? '–' : Number(v).toLocaleString('en-US'));
export const fmtNum = (v, d = 1) =>
  v === null || v === undefined || Number.isNaN(Number(v)) ? '–' : Number(v).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
export const fmtPct = (v, d = 1) => (v === null || v === undefined ? '–' : `${(Number(v) * 100).toFixed(d)}%`);
export const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '–');
export const fmtDateTime = (iso) =>
  iso ? `${new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })} UTC` : '–';
export const fmtDuration = (h) => {
  if (h === null || h === undefined) return '–';
  if (h < 1) return `${Math.round(h * 60)} min`;
  if (h < 48) return `${fmtNum(h, 1)} h`;
  return `${fmtNum(h / 24, 1)} days`;
};
export const fmtP = (p) => (p === null || p === undefined ? '–' : p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(3)}`);
export const shortRegion = (r) => (r ? r.replace(' Region', '') : 'Unassigned');

export const PRIORITY_COLORS = { high: '#ff6b2c', medium: '#f5b02e', low: '#3fb8a6' };
export const SENSOR_COLORS = { VIIRS: '#ff6b2c', MODIS: '#3fb8a6' };
