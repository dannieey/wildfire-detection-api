import { useEffect, useRef, useState } from 'react';

// Fetch helper: re-runs when deps change, ignores stale responses.
export function useApi(fn, deps, { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: enabled });
  const seq = useRef(0);
  useEffect(() => {
    if (!enabled) { setState((s) => ({ ...s, loading: false })); return; }
    const id = ++seq.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn()
      .then((data) => id === seq.current && setState({ data, error: null, loading: false }))
      .catch((error) => id === seq.current && setState({ data: null, error, loading: false }));
  }, [...deps, enabled]); // eslint-disable-line react-hooks/exhaustive-deps
  return state;
}

// Filters object -> API query params (drops empty values, adds dataset).
export function toParams(dataset, f) {
  const p = { dataset };
  if (f.start) p.start = f.start;
  if (f.end) p.end = f.end;
  if (f.sensor) p.sensor = f.sensor;
  if (f.region) p.region = f.region;
  return p;
}
export function toEventParams(dataset, f) {
  const p = toParams(dataset, f);
  if (f.minPriority) p.min_priority = f.minPriority;
  if (f.hidePersistent) p.exclude_persistent = true;
  return p;
}
