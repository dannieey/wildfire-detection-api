"""Acceptance tests linked to requirement IDs in docs/requirements_spec.md."""
import numpy as np
import pandas as pd
import pytest

from src.analysis.evaluation import h1_null_model
from src.api.service import DataStore, Filters
from src.clustering.events import summarise_events
from src.clustering.st_dbscan import cluster_detections, st_dbscan_labels
from src.export import events_geojson
from src.ingestion import firms_client
from src.processing.schema import to_unified

KEY = "x" * 32  # dummy value, not a real MAP_KEY


def _clustered(times, lat, lon, frp=5.0):
    n = len(times)
    t = pd.to_datetime(times, utc=True)
    return pd.DataFrame({
        "event_id": ["VIIRS-000000"] * n, "is_noise": [False] * n, "sensor": ["VIIRS"] * n,
        "latitude": np.asarray(lat, float), "longitude": np.asarray(lon, float),
        "acq_datetime": t, "acq_date": t.strftime("%Y-%m-%d"), "frp": [float(frp)] * n,
        "brightness_k": [330.0] * n, "confidence_level": ["nominal"] * n, "daynight": ["D"] * n,
    })


def test_fr02_modis_confidence_thresholds():
    """FR-02: MODIS 0-100 % is mapped to low < 30 <= nominal < 80 <= high."""
    df = pd.DataFrame({"latitude": [50.0] * 4, "longitude": [70.0] * 4, "acq_date": ["2025-07-01"] * 4,
                       "acq_time": [100] * 4, "brightness": [320.0] * 4, "bright_t31": [290.0] * 4,
                       "instrument": ["MODIS"] * 4, "satellite": ["Terra"] * 4,
                       "confidence": [29, 30, 79, 80], "frp": [5.0] * 4})
    assert list(to_unified(df)["confidence_level"]) == ["low", "nominal", "nominal", "high"]


def test_fr04_chaining_keeps_multi_day_fire_together():
    """FR-04: detections one day apart are chained although first and last are 6 days apart."""
    t = pd.Series(pd.date_range("2025-07-01", periods=7, freq="D", tz="UTC"))
    labels = st_dbscan_labels(np.full(7, 50.0), np.full(7, 70.0), t, eps_km=3, eps_days=2)
    assert len(set(labels)) == 1 and labels[0] >= 0


def test_fr04_thresholds_are_inclusive_and_configurable():
    """FR-04: a pair 2.2 km apart joins at eps_km = 3 and separates at eps_km = 1."""
    t = pd.Series(pd.to_datetime(["2025-07-01", "2025-07-02"], utc=True))
    lat, lon = np.array([50.0, 50.02]), np.array([70.0, 70.0])
    assert set(st_dbscan_labels(lat, lon, t, eps_km=3, eps_days=2)) == {0}
    assert set(st_dbscan_labels(lat, lon, t, eps_km=1, eps_days=2)) == {-1}


def test_fr04_sensors_are_clustered_separately():
    """FR-04: MODIS must stay independent of VIIRS, otherwise H1 is not valid."""
    df = pd.DataFrame({"sensor": ["VIIRS", "MODIS"], "latitude": [50.0, 50.0], "longitude": [70.0, 70.0],
                       "acq_datetime": pd.to_datetime(["2025-07-01", "2025-07-01"], utc=True)})
    assert cluster_detections(df)["is_noise"].all()


@pytest.mark.parametrize("frp,expected", [(29.9, "low"), (30.0, "medium"), (99.9, "medium"), (100.0, "high")])
def test_fr05_priority_boundaries(frp, expected):
    """FR-05: documented FRP limits 30 MW and 100 MW."""
    ev = summarise_events(_clustered(["2025-07-01", "2025-07-02"], [50, 50.001], [70, 70.001], frp))
    assert ev.iloc[0]["priority"] == expected


def test_fr05_status_active_within_48_hours():
    """FR-05: active if the last detection is at most 48 h before the reference time."""
    d = _clustered(["2025-07-01", "2025-07-02"], [50, 50.001], [70, 70.001])
    end = d["acq_datetime"].max()
    assert summarise_events(d, reference_time=end + pd.Timedelta(hours=48)).iloc[0]["status"] == "active"
    assert summarise_events(d, reference_time=end + pd.Timedelta(hours=49)).iloc[0]["status"] == "inactive"


def test_fr06_persistent_hotspot_flag():
    """FR-06: >= 30 days within <= 2 km is persistent; a shorter event is not."""
    long_ = pd.date_range("2025-06-01", periods=32, freq="D")
    short = long_[:10]
    assert summarise_events(_clustered(long_, [50] * 32, [70] * 32)).iloc[0]["persistent_hotspot"]
    assert not summarise_events(_clustered(short, [50] * 10, [70] * 10)).iloc[0]["persistent_hotspot"]


@pytest.fixture()
def small_store(monkeypatch):
    ev = pd.DataFrame({
        "event_id": ["A", "B"], "sensor": ["VIIRS", "VIIRS"], "n_detections": [5, 60],
        "start_time": pd.to_datetime(["2025-07-01", "2025-08-01"], utc=True),
        "end_time": pd.to_datetime(["2025-07-03", "2025-09-15"], utc=True),
        "centroid_lon": [60.0, 80.0], "centroid_lat": [50.0, 48.0], "region": ["R1", "R2"],
        "priority": ["low", "high"], "status": ["inactive", "active"], "persistent_hotspot": [False, True]})
    s = DataStore("unused")
    monkeypatch.setattr(s, "_load", lambda name: (None, ev, {}, {}))
    return s


@pytest.mark.parametrize("flt,ids", [
    (Filters(bbox=(55, 45, 65, 55)), ["A"]), (Filters(region="R2"), ["B"]), (Filters(status="active"), ["B"]),
    (Filters(exclude_persistent=True), ["A"]), (Filters(min_detections=10), ["B"]),
    (Filters(start="2025-07-03", end="2025-07-03"), ["A"]),
])
def test_fr08_event_filters(small_store, flt, ids):
    """FR-08: every event filter returns exactly the expected events."""
    assert list(small_store.events("x", flt)["event_id"]) == ids


def test_fr07_geojson_uses_lon_lat_order():
    """FR-07: GeoJSON coordinates are [longitude, latitude] (RFC 7946)."""
    ev = summarise_events(_clustered(["2025-07-01", "2025-07-02"], [50, 50.001], [70, 70.001]))
    lon, lat = events_geojson(ev, geometry="point")["features"][0]["geometry"]["coordinates"]
    assert 69 < lon < 71 and 49 < lat < 51


class _Resp:
    def __init__(self, code, text):
        self.status_code, self.text = code, text


def test_fr11_nfr04_retry_then_success(monkeypatch):
    """FR-11/NFR-04: one failed FIRMS request is retried."""
    replies = iter([_Resp(500, "error"), _Resp(200, "latitude,longitude\n50,70\n")])
    monkeypatch.setattr(firms_client.requests, "get", lambda *a, **k: next(replies))
    monkeypatch.setattr(firms_client.time, "sleep", lambda s: None)
    assert len(firms_client.fetch_area("VIIRS_SNPP_NRT", map_key=KEY)) == 1


def test_nfr05_key_never_appears_in_errors(monkeypatch):
    """NFR-05: the MAP_KEY is redacted from error messages."""
    monkeypatch.setattr(firms_client.requests, "get", lambda *a, **k: _Resp(403, f"bad key {KEY}"))
    monkeypatch.setattr(firms_client.time, "sleep", lambda s: None)
    with pytest.raises(firms_client.FirmsError) as err:
        firms_client.fetch_area("VIIRS_SNPP_NRT", map_key=KEY)
    assert KEY not in str(err.value) and "***MAP_KEY***" in str(err.value)


def test_fr11_day_range_is_validated():
    """FR-11: the FIRMS Area API accepts 1-5 days only."""
    with pytest.raises(ValueError):
        firms_client.fetch_area("VIIRS_SNPP_NRT", day_range=6, map_key=KEY)


def test_fr10_h1_null_model():
    """FR-10: expected rate is 1 - (1 - p)^k; only a clearly higher observed rate exceeds the null."""
    sizes = pd.Series([2] * 1000)
    high = h1_null_model(sizes, pd.Series([True] * 400 + [False] * 600), 0.1)
    same = h1_null_model(sizes, pd.Series([True] * 190 + [False] * 810), 0.1)
    assert high["expected_rate_under_null"] == pytest.approx(0.19) and high["events_exceed_null"]
    assert not same["events_exceed_null"]
