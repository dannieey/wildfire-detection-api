"""Architecture, methodology and Gantt diagrams (PNG, English only)."""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch  # noqa: E402

OUT = Path(__file__).resolve().parents[1] / "docs" / "figures"
OUT.mkdir(parents=True, exist_ok=True)
BLUE, ORANGE, AQUA, GRAY = "#2a78d6", "#eb6834", "#1baf7a", "#52514e"
LIGHT = {"blue": "#e6f0fc", "orange": "#fdece4", "aqua": "#e3f6ee", "gray": "#f1f0ec"}
plt.rcParams.update({"font.family": "DejaVu Sans", "savefig.dpi": 300, "savefig.bbox": "tight"})


def box(ax, x, y, w, h, title, body, edge, fill):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.02,rounding_size=0.08",
                                linewidth=1.4, edgecolor=edge, facecolor=fill))
    ax.text(x + w / 2, y + h - 0.16, title, ha="center", va="top", fontsize=9.5, fontweight="bold", color="#0b0b0b")
    ax.text(x + w / 2, y + h - 0.48, body, ha="center", va="top", fontsize=7.6, color=GRAY, linespacing=1.35)


def arrow(ax, x1, y1, x2, y2, label=None):
    ax.add_patch(FancyArrowPatch((x1, y1), (x2, y2), arrowstyle="-|>", mutation_scale=12, lw=1.3, color=GRAY))
    if label:
        ax.text((x1 + x2) / 2, (y1 + y2) / 2 + 0.1, label, ha="center", fontsize=7, color=GRAY, style="italic")


def architecture():
    fig, ax = plt.subplots(figsize=(11.8, 4.6))
    ax.set_xlim(0, 11.8)
    ax.set_ylim(0, 4.6)
    ax.axis("off")
    box(ax, 0.1, 2.6, 1.9, 1.7, "NASA FIRMS", "Yearly country archives\n(VIIRS NOAA-20, S-NPP,\nMODIS)\nArea API (NRT, 1-5 days)",
        GRAY, LIGHT["gray"])
    box(ax, 2.5, 2.6, 1.9, 1.7, "Ingestion", "CSV loader\nFIRMS API client\n(MAP_KEY in .env,\nretries, redaction)",
        BLUE, LIGHT["blue"])
    box(ax, 4.9, 2.6, 1.9, 1.7, "Preprocessing", "Unified schema\nValidation, de-duplication\nType filter (static sources)\nConfidence filter\nRegion assignment",
        BLUE, LIGHT["blue"])
    box(ax, 7.3, 2.6, 1.9, 1.7, "Event engine", "Spatiotemporal DBSCAN\n(eps = 3 km, 2 days)\nEvent summaries:\nhull, area, FRP,\npriority, status",
        BLUE, LIGHT["blue"])
    box(ax, 7.3, 0.25, 1.9, 1.7, "Processed store", "detections.csv\nevents.csv / GeoJSON\nmeta.json\nevaluation.json",
        GRAY, LIGHT["gray"])
    box(ax, 4.9, 0.25, 1.9, 1.7, "Evaluation", "H1 cross-sensor test\nH2 temporal vs spatial\nSensitivity grid\nData-quality report",
        AQUA, LIGHT["aqua"])
    box(ax, 9.75, 0.25, 1.9, 1.7, "REST API", "FastAPI, GeoJSON\n14 endpoints:\nfilters, statistics,\nexport, refresh", BLUE, LIGHT["blue"])
    box(ax, 9.75, 2.6, 1.9, 1.7, "Web client", "React + MapLibre GL JS\nMap, filters, event\ndrawer, analytics,\nmethodology pages",
        ORANGE, LIGHT["orange"])
    arrow(ax, 2.0, 3.45, 2.5, 3.45)
    arrow(ax, 4.4, 3.45, 4.9, 3.45)
    arrow(ax, 6.8, 3.45, 7.3, 3.45)
    arrow(ax, 8.25, 2.6, 8.25, 1.95)
    arrow(ax, 7.3, 1.1, 6.8, 1.1)
    arrow(ax, 9.2, 1.1, 9.75, 1.1)
    arrow(ax, 10.7, 1.95, 10.7, 2.6, None)
    ax.text(10.78, 2.22, "GeoJSON / JSON", fontsize=7, color=GRAY, style="italic")
    fig.savefig(OUT / "fig8_architecture.png")
    plt.close(fig)


def methodology():
    fig, ax = plt.subplots(figsize=(11, 3.9))
    ax.set_xlim(0, 11)
    ax.set_ylim(0, 3.45)
    ax.axis("off")
    ax.text(0.1, 3.25, "QUANTITATIVE STRAND", fontsize=8.5, fontweight="bold", color=BLUE)
    ax.text(0.1, 1.45, "QUALITATIVE STRAND", fontsize=8.5, fontweight="bold", color=AQUA)
    q = [("Data", "142,803 FIRMS records\nKazakhstan, 2025"), ("Processing", "Cleaning, ST-DBSCAN,\nevent summaries"),
         ("H1 test", "Cross-sensor confirmation\nchi-square, odds ratio"), ("H2 test", "Duration comparison\nMann-Whitney U"),
         ("Robustness", "Size-independence check\nparameter sensitivity")]
    for i, (t, b) in enumerate(q):
        box(ax, 0.1 + i * 2.2, 1.95, 1.9, 1.15, t, b, BLUE, LIGHT["blue"])
        if i:
            arrow(ax, 0.1 + i * 2.2 - 0.3, 2.5, 0.1 + i * 2.2, 2.5)
    ql = [("Case review", "Content analysis of 30\nlargest + 5 persistent events"),
          ("Typology", "Five fire patterns,\nreproducible rules"),
          ("H3 test", "Pattern differences on\nattributes not used in rules"),
          ("Integration", "Joint interpretation\nand limitations")]
    for i, (t, b) in enumerate(ql):
        box(ax, 0.1 + i * 2.75, 0.15, 2.3, 1.15, t, b, AQUA, LIGHT["aqua"])
        if i:
            arrow(ax, 0.1 + i * 2.75 - 0.45, 0.7, 0.1 + i * 2.75, 0.7)
    arrow(ax, 9.95, 1.95, 9.3, 1.3)
    fig.savefig(OUT / "fig9_methodology.png")
    plt.close(fig)


def gantt():
    tasks = [
        ("Topic selection and literature search (A1)", 1, 2, "done"),
        ("Research question development (A2)", 3, 4, "done"),
        ("Requirements, architecture diagrams", 3, 5, "done"),
        ("UI kit and frontend scaffold", 4, 6, "done"),
        ("Methodology and first implementation (A3)", 5, 7, "done"),
        ("Data pipeline, ST-DBSCAN, REST API", 7, 9, "done"),
        ("Quantitative evaluation (H1, H2)", 8, 9, "done"),
        ("Frontend-backend integration", 9, 10, "progress"),
        ("Qualitative case review (H3)", 9, 9, "done"),
        ("Final paper and presentation", 9, 10, "progress"),
    ]
    fig, ax = plt.subplots(figsize=(10, 4.2))
    for i, (name, s, e, st) in enumerate(tasks[::-1]):
        ax.barh(i, e - s + 1, left=s - 0.5, height=0.55, color=BLUE if st == "done" else ORANGE)
    ax.set_yticks(range(len(tasks)), [t[0] for t in tasks[::-1]], fontsize=9)
    ax.set_xticks(range(1, 11), [f"W{w}" for w in range(1, 11)], fontsize=9)
    ax.set_xlim(0.5, 10.5)
    ax.grid(axis="x", color="#e6e5e1")
    ax.set_axisbelow(True)
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    from matplotlib.patches import Patch
    ax.legend(handles=[Patch(color=BLUE, label="Completed"), Patch(color=ORANGE, label="In progress")],
              loc="upper right", frameon=False, fontsize=9)
    fig.savefig(OUT / "fig10_gantt.png")
    plt.close(fig)


if __name__ == "__main__":
    architecture()
    methodology()
    gantt()
    print("diagrams written")
