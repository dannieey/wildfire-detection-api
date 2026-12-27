"""Performance check for NFR-01 / NFR-02 (success criterion SC-6).

Offline:   python -m scripts.benchmark --rows 127000
HTTP API:  python -m scripts.benchmark --url http://127.0.0.1:8000 --requests 200

The offline mode uses SYNTHETIC data of national-year volume. It measures speed only;
the numbers are never research results.
"""
from __future__ import annotations

import argparse
import json
import platform
import tempfile
import time
from pathlib import Path

import numpy as np
import pandas as pd

BBOXES = [None, "60,48,72,55", "76,42,84,48", "46,44,56,52"]


def synth(n: int, sensor: str, seed: int = 1) -> pd.DataFrame:
    """n FIRMS-format rows: 80 % in compact multi-day fires, 20 % scattered, spring/autumn peaks."""
    rng = np.random.default_rng(seed)
    sizes = np.minimum(rng.pareto(1.1, n) * 4 + 2, 3000).astype(int)
    sizes = sizes[: np.searchsorted(np.cumsum(sizes), 0.8 * n)]
    day = np.where(rng.random(len(sizes)) < 0.65, rng.normal(110, 18, len(sizes)), rng.normal(275, 22, len(sizes)))
    k, m = np.repeat(np.arange(len(sizes)), sizes), int(sizes.sum())
    spread = 0.004 * np.sqrt(sizes)[k]
    lat = rng.uniform(43, 54, len(sizes))[k] + rng.normal(0, 1, m) * spread
    lon = rng.uniform(50, 84, len(sizes))[k] + rng.normal(0, 1, m) * spread
    d = np.clip(day, 1, 355)[k] + rng.exponential(1.0, m).clip(0, 8)
    r = n - m
    lat, lon = np.r_[lat, rng.uniform(43, 54, r)], np.r_[lon, rng.uniform(50, 84, r)]
    ts = pd.Timestamp("2025-01-01") + pd.to_timedelta(np.r_[d, rng.uniform(0, 364, r)], unit="D")
    b1, b2 = ("bright_ti4", "bright_ti5") if sensor == "VIIRS" else ("brightness", "bright_t31")
    return pd.DataFrame({
        "latitude": lat.round(5), "longitude": lon.round(5), b1: rng.uniform(300, 367, n).round(2), "scan": 0.4,
        "track": 0.4, "acq_date": ts.strftime("%Y-%m-%d"), "acq_time": ts.strftime("%H%M").astype(int),
        "satellite": "N20" if sensor == "VIIRS" else "Terra", "instrument": sensor,
        "confidence": "n" if sensor == "VIIRS" else 70, "version": "2.0", b2: rng.uniform(270, 300, n).round(2),
        "frp": rng.gamma(2, 6, n).round(2), "daynight": "D", "type": 0})


def pct(ms: list[float]) -> dict:
    return {"n": len(ms), "p50_ms": round(float(np.percentile(ms, 50)), 1),
            "p95_ms": round(float(np.percentile(ms, 95)), 1), "max_ms": round(max(ms), 1)}


def offline(rows: int, n_req: int) -> dict:
    from src import pipeline
    from src.api.service import DataStore, Filters
    from src.core import config
    from src.export import events_geojson

    reference = config.settings.reference_dir / "kaz_adm1.geojson"
    with tempfile.TemporaryDirectory() as tmp:
        t = Path(tmp)
        synth(rows, "VIIRS").to_csv(t / "v.csv", index=False)
        synth(max(rows // 8, 10), "MODIS", 2).to_csv(t / "m.csv", index=False)
        object.__setattr__(config.settings, "data_dir", t)
        t0 = time.perf_counter()
        meta = pipeline.run("bench", [str(t / "v.csv")], [str(t / "m.csv")], regions=str(reference))
        total = time.perf_counter() - t0
        store = DataStore(t / "processed")
        store.meta("bench")  # warm cache, as in a running server
        ms = []
        for i in range(n_req):
            box, month = BBOXES[i % 4], i % 12 + 1
            f = Filters(start=f"2025-{month:02d}-01", end=f"2025-{month:02d}-28",
                        bbox=tuple(map(float, box.split(","))) if box else None)
            a = time.perf_counter()
            json.dumps(events_geojson(store.events("bench", f)))
            ms.append((time.perf_counter() - a) * 1000)
        a = time.perf_counter()
        json.dumps(events_geojson(store.events("bench", Filters())))
        full = (time.perf_counter() - a) * 1000
    return {"data": "synthetic", "machine": f"{platform.system()} {platform.machine()}, Python {platform.python_version()}",
            "raw_rows": rows + max(rows // 8, 10), "detections": meta["n_detections"], "events": meta["n_events"],
            "pipeline_seconds": round(total, 1), "pipeline_stages": meta["timing_seconds"],
            "events_query_month": pct(ms), "events_query_full_year_ms": round(full, 1)}


def http(url: str, n_req: int) -> dict:
    import requests

    ms, errors = [], 0
    s = requests.Session()
    for i in range(n_req):
        month = i % 12 + 1
        p = {"start": f"2025-{month:02d}-01", "end": f"2025-{month:02d}-28"}
        if BBOXES[i % 4]:
            p["bbox"] = BBOXES[i % 4]
        a = time.perf_counter()
        r = s.get(f"{url.rstrip('/')}/api/v1/events", params=p, timeout=30)
        ms.append((time.perf_counter() - a) * 1000)
        errors += r.status_code != 200
    return {"url": url, "errors": errors, "events_endpoint": pct(ms)}


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--rows", type=int, default=127000)
    ap.add_argument("--requests", type=int, default=200)
    ap.add_argument("--url")
    a = ap.parse_args()
    print(json.dumps(http(a.url, a.requests) if a.url else offline(a.rows, a.requests), indent=2))
