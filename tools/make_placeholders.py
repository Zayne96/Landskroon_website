"""Generate art-directed SVG placeholders for the Landskroon prototype.

Each file stands in for one shot in docs/04-shot-list.md. They are drawn
abstractly (sky, Paarl Mountain ridge, vines, oaks, lawns) so the page reads
as finished while real renders and photography are produced.

Run:  python3 tools/make_placeholders.py   (writes to images/)
"""
import math
import random
from pathlib import Path

W, H = 1600, 1000
OUT = Path(__file__).resolve().parent.parent / "images"
OUT.mkdir(exist_ok=True)


def grad(id_, stops, x2="0", y2="1", radial=False, cx=".5", cy=".5", r=".5"):
    s = "".join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
    if radial:
        return f'<radialGradient id="{id_}" cx="{cx}" cy="{cy}" r="{r}">{s}</radialGradient>'
    return f'<linearGradient id="{id_}" x1="0" y1="0" x2="{x2}" y2="{y2}">{s}</linearGradient>'


def ridge_path(seed, base, amp, domes=0, x0=-50, x1=W + 50, bottom=H):
    """Smooth mountain profile; `domes` adds rounded granite outcrops (Paarl Rock)."""
    rnd = random.Random(seed)
    phases = [rnd.uniform(0, 6.28) for _ in range(4)]
    freqs = [1.1, 2.3, 4.7, 9.1]
    amps = [1.0, 0.45, 0.18, 0.06]
    dome_x = [rnd.uniform(0.25, 0.75) * W for _ in range(domes)]
    pts = []
    for i in range(0, 81):
        x = x0 + (x1 - x0) * i / 80
        t = x / W
        y = sum(a * math.sin(f * t * 3.14 + p) for a, f, p in zip(amps, freqs, phases))
        y = base - amp * (0.55 + 0.45 * y)
        for dx in dome_x:
            d = (x - dx) / 170
            y -= amp * 0.3 * math.exp(-d * d) if abs(d) < 3 else 0
        pts.append((x, y))
    d = f"M{x0},{bottom} " + " ".join(f"L{x:.0f},{y:.0f}" for x, y in pts) + f" L{x1},{bottom} Z"
    return d


def vines(horizon, vx, color, rows=22, spread=2600, opacity=0.9, alt=None):
    """Vine rows converging to a vanishing point on the horizon."""
    out = []
    for i in range(rows):
        a = -spread / 2 + spread * i / rows
        b = a + spread / rows * 0.42
        out.append(
            f'<path d="M{vx + a * 0.02:.0f},{horizon} L{vx + a:.0f},{H} L{vx + b:.0f},{H} '
            f'L{vx + b * 0.02:.0f},{horizon} Z" fill="{alt if (alt and i % 2) else color}" opacity="{opacity}"/>'
        )
    return "".join(out)


def oak(x, y, s, color, seed):
    rnd = random.Random(seed)
    blobs = "".join(
        f'<ellipse cx="{x + rnd.uniform(-60, 60) * s:.0f}" cy="{y - rnd.uniform(40, 140) * s:.0f}" '
        f'rx="{rnd.uniform(50, 90) * s:.0f}" ry="{rnd.uniform(35, 60) * s:.0f}"/>'
        for _ in range(9)
    )
    trunk = f'<path d="M{x - 8 * s:.0f},{y} L{x - 4 * s:.0f},{y - 70 * s:.0f} L{x + 5 * s:.0f},{y - 70 * s:.0f} L{x + 9 * s:.0f},{y} Z"/>'
    return f'<g fill="{color}">{trunk}{blobs}</g>'


def lights(x0, x1, y, sag, n, color):
    out = [f'<path d="M{x0},{y} Q{(x0 + x1) / 2},{y + sag * 2} {x1},{y}" stroke="{color}" stroke-opacity=".35" fill="none" stroke-width="1.5"/>']
    for i in range(1, n):
        t = i / n
        x = x0 + (x1 - x0) * t
        yy = (1 - t) ** 2 * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * y
        out.append(f'<circle cx="{x:.0f}" cy="{yy + 6:.0f}" r="3.2" fill="{color}"/>'
                   f'<circle cx="{x:.0f}" cy="{yy + 6:.0f}" r="14" fill="{color}" opacity=".12"/>')
    return "".join(out)


def svg(name, body, defs=""):
    doc = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">'
           f"<defs>{defs}</defs>{body}</svg>")
    (OUT / name).write_text(doc)


def landscape(p, horizon=620, sun=(1080, 470, 70), domes=2, extra="", seed=3, pre=""):
    defs = (grad("sky", [(0, p["sky0"], 1), (0.7, p["sky1"], 1), (1, p["sky2"], 1)])
            + grad("glow", [(0, p["sun"], 0.9), (0.35, p["sun"], 0.25), (1, p["sun"], 0)], radial=True)
            + grad("haze", [(0, p["sky2"], 0), (1, p["sky2"], 0.6)]))
    sx, sy, sr = sun
    body = (f'<rect width="{W}" height="{H}" fill="url(#sky)"/>'
            f'<circle cx="{sx}" cy="{sy}" r="{sr * 6}" fill="url(#glow)"/>'
            f'<circle cx="{sx}" cy="{sy}" r="{sr}" fill="{p["sun"]}" opacity="{p.get("sunop", 1)}"/>' + pre +
            f'<path d="{ridge_path(seed + 7, horizon - 40, 150)}" fill="{p["far"]}"/>'
            f'<path d="{ridge_path(seed, horizon, 260, domes)}" fill="{p["mid"]}"/>'
            f'<rect y="{horizon - 160}" width="{W}" height="160" fill="url(#haze)"/>'
            f'<path d="{ridge_path(seed + 3, horizon + 40, 70)}" fill="{p["near"]}"/>'
            + extra)
    return defs, body


P = {
    "dawn": dict(sky0="#c9cfd3", sky1="#ecdfcf", sky2="#f3e6d3", sun="#fff4dc", far="#b9b7b3", mid="#9b968f", near="#7d7a66", ground="#6f7357", sunop=.9),
    "noon": dict(sky0="#b7c8cf", sky1="#e6e2d4", sky2="#efe6cf", sun="#fffaf0", far="#aeb0a8", mid="#8f8d80", near="#6e7350", ground="#7c8556", sunop=.7),
    "golden": dict(sky0="#d9b277", sky1="#efc98d", sky2="#f6dcae", sun="#fff1cf", far="#b98d63", mid="#8a6248", near="#5b4a32", ground="#6a5a34"),
    "dusk": dict(sky0="#3b2a3d", sky1="#a45d4d", sky2="#e3a06a", sun="#ffd39a", far="#6b4148", mid="#43272f", near="#2c1d20", ground="#2a1e1c"),
    "night": dict(sky0="#120f14", sky1="#221a22", sky2="#3a2a2a", sun="#efe6d0", far="#3a2d31", mid="#272024", near="#141012", ground="#120e0f", sunop=.85),
}


def ground(p, y, color=None):
    return f'<rect y="{y}" width="{W}" height="{H - y}" fill="{color or p["ground"]}"/>'


# 01 — Estate at golden hour, over the vines to Paarl Mountain (hero)
p = P["golden"]
d, b = landscape(p, 600, (1120, 430, 64), 3,
                 ground(p, 600) + vines(600, 820, "#4c3d27", 26, 3400, .85, "#77623d"))
svg("shot-01-estate-golden-hour.svg", b, d)

# 02 — The lawn in the afternoon, oaks framing the mountain
p = P["noon"]
d, b = landscape(p, 640, (380, 260, 54), 2,
                 ground(p, 640, "#8a9562")
                 + f'<rect y="760" width="{W}" height="240" fill="#76814f"/>'
                 + oak(260, 700, 1.6, "#4b5235", 4) + oak(1380, 690, 1.9, "#454c31", 9) + oak(1560, 720, 1.2, "#3f462d", 11),
                 seed=5)
svg("shot-02-lawn-afternoon.svg", b, d)

# 03 — Long table on the lawn at dusk, festoon lights
p = P["dusk"]
table = ('<path d="M420,760 L1180,760 L1500,1000 L100,1000 Z" fill="#ead9c0" opacity=".92"/>'
         '<path d="M420,760 L1180,760 L1190,772 L410,772 Z" fill="#c9b293"/>'
         + "".join(f'<circle cx="{560 + i * 70}" cy="{768 - 0}" r="3" fill="#ffd39a"/>' for i in range(10)))
d, b = landscape(p, 640, (800, 560, 58), 2,
                 ground(p, 640) + oak(170, 720, 2.1, "#1c1416", 2) + oak(1460, 700, 2.3, "#1a1315", 6)
                 + lights(0, 800, 250, 60, 11, "#ffdca8") + lights(800, 1600, 250, 60, 11, "#ffdca8") + table, seed=9)
svg("shot-03-long-table-dusk.svg", b, d)

# 04 — Vines in morning mist
p = P["dawn"]
mist = grad("mist", [(0, "#f5ece0", 0), (.5, "#f5ece0", .75), (1, "#f5ece0", 0)])
d, b = landscape(p, 560, (300, 400, 46), 1,
                 ground(p, 560, "#7c805f") + vines(560, 700, "#5c6346", 30, 3800, .9, "#868a67")
                 + '<rect y="500" width="1600" height="200" fill="url(#mist)"/>', seed=2)
svg("shot-04-vines-morning.svg", b, d + mist)

# 05 — Dining room at evening: arched windows looking onto dusk
p = P["dusk"]
room = grad("room", [(0, "#2b1b1c", 1), (1, "#1a1112", 1)])
d, b = landscape(p, 640, (800, 600, 40), 2, ground(p, 640), seed=12)
arches = "".join(
    f'<path d="M{x},900 L{x},420 A150,150 0 0 1 {x + 300},420 L{x + 300},900 Z" fill="black"/>' for x in (180, 650, 1120))
mask = f'<mask id="win"><rect width="{W}" height="{H}" fill="white"/>{arches}</mask>'
interior = (f'<rect width="{W}" height="{H}" fill="url(#room)" mask="url(#win)"/>'
            '<rect y="880" width="1600" height="120" fill="#140d0e"/>'
            '<path d="M120,860 L1480,860 L1560,940 L40,940 Z" fill="#e7d6bd" opacity=".9"/>'
            + "".join(f'<circle cx="{220 + i * 130}" cy="850" r="5" fill="#ffd39a"/><circle cx="{220 + i * 130}" cy="850" r="26" fill="#ffd39a" opacity=".12"/>' for i in range(10)))
svg("shot-05-dining-room-evening.svg", b + interior, d + room + mask)

# 06 — Cellar, night: receding arches and barrels
cel = grad("cel", [(0, "#3a2620", 1), (1, "#120c0b", 1)], radial=True, cy=".45", r=".7")
arch = "".join(
    f'<path d="M{800 - w},{700 + i * 12} L{800 - w},{460 - i * 30} A{w},{w * .8} 0 0 1 {800 + w},{460 - i * 30} L{800 + w},{700 + i * 12}" '
    f'fill="none" stroke="#d7a86e" stroke-opacity="{.5 - i * .06}" stroke-width="{3 + i * 2}"/>'
    for i, w in enumerate([90, 150, 230, 330, 460, 620]))
barrels = "".join(
    f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r}" fill="#4a2e22" stroke="#8a5b3c" stroke-width="4"/>'
    f'<ellipse cx="{x}" cy="{y}" rx="{r * .55}" ry="{r * .55}" fill="none" stroke="#6b4430" stroke-width="3"/>'
    for x, y, r in [(170, 820, 110), (400, 840, 95), (1200, 840, 95), (1430, 820, 110), (290, 640, 90), (1310, 640, 90)])
svg("shot-06-cellar-night.svg", f'<rect width="{W}" height="{H}" fill="url(#cel)"/>{arch}{barrels}', cel)

# 07 — Plate on linen, top-down
lin = grad("lin", [(0, "#efe5d4", 1), (1, "#e3d4bb", 1)])
plate = ('<circle cx="800" cy="500" r="330" fill="#000" opacity=".08" transform="translate(14 18)"/>'
         '<circle cx="800" cy="500" r="330" fill="#f7f2ea"/><circle cx="800" cy="500" r="250" fill="#efe7da"/>'
         '<path d="M690,520 C720,420 860,400 900,470 C940,540 860,600 780,590 C730,585 680,570 690,520Z" fill="#6b3b2f"/>'
         '<path d="M760,470 C800,440 850,450 860,480" stroke="#9aa36b" stroke-width="16" fill="none" stroke-linecap="round"/>'
         '<circle cx="880" cy="560" r="16" fill="#c9a15a"/><circle cx="720" cy="470" r="10" fill="#9aa36b"/>'
         '<rect x="1230" y="210" width="18" height="600" rx="9" fill="#b9aa92"/><rect x="330" y="230" width="16" height="560" rx="8" fill="#b9aa92"/>'
         '<circle cx="1330" cy="250" r="110" fill="#7a2b34" opacity=".18"/>')
svg("shot-07-plate-detail.svg", f'<rect width="{W}" height="{H}" fill="url(#lin)"/>' + plate, lin)

# 08 — A glass held against the last light
p = P["golden"]
d, b = landscape(p, 700, (800, 520, 120), 2, ground(p, 700, "#5b4a32"), seed=21)
glass = ('<path d="M690,180 L910,180 C930,330 900,450 800,480 C700,450 670,330 690,180Z" fill="#fff" opacity=".18" stroke="#fff6e6" stroke-opacity=".7" stroke-width="4"/>'
         '<path d="M684,300 C690,400 720,455 800,472 C880,455 910,400 916,300 Z" fill="#6e1f2b" opacity=".82"/>'
         '<rect x="795" y="478" width="10" height="300" fill="#fff6e6" opacity=".6"/>'
         '<ellipse cx="800" cy="782" rx="110" ry="16" fill="#fff6e6" opacity=".5"/>')
svg("shot-08-glass-last-light.svg", b + glass, d)

# 09 — A single oak on the lawn, morning
p = P["dawn"]
d, b = landscape(p, 620, (1250, 300, 50), 1,
                 ground(p, 620, "#8f946c") + oak(780, 760, 3.2, "#4a4f36", 17)
                 + '<ellipse cx="800" cy="770" rx="420" ry="34" fill="#5c6146" opacity=".5"/>', seed=31)
svg("shot-09-oak-morning.svg", b, d)

# 10 — Mountain under stars
p = P["night"]
rnd = random.Random(4)
stars = "".join(f'<circle cx="{rnd.uniform(0, W):.0f}" cy="{rnd.uniform(0, 520):.0f}" r="{rnd.uniform(.6, 2.2):.1f}" fill="#f6efe0" opacity="{rnd.uniform(.3, .9):.2f}"/>' for _ in range(220))
d, b = landscape(p, 680, (1260, 200, 34), 3, ground(p, 680), seed=8, pre=stars)
svg("shot-10-mountain-night.svg", b, d)

# 11 — Ceremony: rows of chairs on the lawn facing the mountain
p = P["golden"]
chairs = []
for r in range(9):
    y = 700 + r * 34 + r * r * 1.6
    s = .5 + r * .14
    for side in (-1, 1):
        for c in range(5):
            x = 800 + side * (60 + c * 70) * s
            chairs.append(f'<rect x="{x - 14 * s:.0f}" y="{y - 30 * s:.0f}" width="{28 * s:.0f}" height="{30 * s:.0f}" rx="{3 * s:.1f}" fill="#f4e7d2" opacity=".9"/>')
d, b = landscape(p, 640, (800, 470, 60), 2,
                 ground(p, 640, "#7e7a45") + '<path d="M770,640 L830,640 L1000,1000 L600,1000Z" fill="#e8d3aa" opacity=".55"/>' + "".join(chairs)
                 + oak(150, 700, 2, "#3e3a22", 3) + oak(1450, 700, 2.2, "#3a3620", 5), seed=14)
svg("shot-11-ceremony-lawn.svg", b, d)

# 12 — The homestead: gabled farmhouse in morning light
p = P["dawn"]
house = ('<rect x="430" y="560" width="740" height="230" fill="#f3ede3"/>'
         '<path d="M400,570 L800,470 L1200,570 Z" fill="#5d5a52"/>'
         '<path d="M720,575 L720,470 C720,430 760,400 800,380 C840,400 880,430 880,470 L880,575Z" fill="#f6f1e8"/>'
         '<path d="M770,790 L770,690 A30,30 0 0 1 830,690 L830,790Z" fill="#5a4a3a"/>'
         + "".join(f'<rect x="{x}" y="640" width="54" height="80" fill="#6c665b"/>' for x in (500, 590, 1000, 1090))
         + '<circle cx="800" cy="460" r="16" fill="#cfc6b6"/>')
d, b = landscape(p, 640, (1300, 330, 50), 2,
                 ground(p, 640, "#8a8f68") + oak(250, 780, 2.2, "#4c5139", 8) + oak(1400, 770, 2.4, "#454a33", 12) + house, seed=40)
svg("shot-12-homestead-morning.svg", b, d)

print("wrote", len(list(OUT.glob("shot-*.svg"))), "placeholders to", OUT)
