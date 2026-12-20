import { useState } from 'react';
import { fmtInt } from '../lib/format.js';

// Grouped vertical bar chart in plain SVG. series: [{ name, color, values: number[] }]
export function BarChart({ labels, series, height = 260, width = 560, valueFormat = fmtInt, yLabel }) {
  const [hover, setHover] = useState(null);
  const W = width, H = height, pad = { l: 52, r: 10, t: 14, b: 30 };
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const nice = niceMax(max);
  const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const band = iw / Math.max(labels.length, 1);
  const bw = Math.max(2, Math.min(28, (band * 0.72) / series.length));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * nice);
  const step = Math.ceil(labels.length / 14);
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={yLabel || 'bar chart'}>
        {ticks.map((t) => {
          const y = pad.t + ih - (t / nice) * ih;
          return (
            <g key={t}>
              <line x1={pad.l} x2={W - pad.r} y1={y} y2={y} className="grid" />
              <text x={pad.l - 8} y={y + 4} textAnchor="end" className="axis">{valueFormat(t)}</text>
            </g>
          );
        })}
        {labels.map((lab, i) => {
          const x0 = pad.l + i * band + (band - bw * series.length) / 2;
          return (
            <g key={lab} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={pad.l + i * band} y={pad.t} width={band} height={ih} fill="transparent" />
              {series.map((s, k) => {
                const v = s.values[i] || 0;
                const h = (v / nice) * ih;
                return <rect key={s.name} x={x0 + k * bw} y={pad.t + ih - h} width={bw - 1.5} height={Math.max(h, 0)} rx="2" fill={s.color} opacity={hover === null || hover === i ? 1 : 0.45} />;
              })}
              {i % step === 0 && <text x={pad.l + i * band + band / 2} y={H - 12} textAnchor="middle" className="axis">{lab}</text>}
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div className="chart-tip">
          <strong>{labels[hover]}</strong>
          {series.map((s) => (
            <span key={s.name}><i style={{ background: s.color }} />{s.name}: {valueFormat(s.values[hover] || 0)}</span>
          ))}
        </div>
      )}
      {series.length > 1 && (
        <div className="legend">
          {series.map((s) => <span key={s.name}><i style={{ background: s.color }} />{s.name}</span>)}
        </div>
      )}
    </div>
  );
}

export function HBar({ value, max, color = '#ff6b2c' }) {
  return (
    <div className="hbar"><div style={{ width: `${Math.max(1, (value / Math.max(max, 1)) * 100)}%`, background: color }} /></div>
  );
}

function niceMax(v) {
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}
