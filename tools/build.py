"""Assemble the static prototype pages from src/pages + src/partials.

Each page in src/pages starts with a JSON front-matter line:
  <!--{"title": "...", "description": "...", "palette": "dawn", "hour": "06:00", "slug": "index"}-->
Placeholders replaced:  {{nav}} {{footer}} {{arrow}} {{arrow-up-right}}
Output: one .html per page at the repo root (what GitHub Pages serves).

Run:  python3 tools/build.py
"""
import json
import re
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
partials = {p.stem: p.read_text() for p in (SRC / "partials").glob("*.html")}
# Cache-busting: GitHub Pages caches CSS/JS for 10 minutes; a new version string forces fresh files
VERSION = time.strftime("%Y%m%d%H%M")
for k in partials:
    partials[k] = (partials[k].replace('css/landskroon.css"', f'css/landskroon.css?v={VERSION}"')
                              .replace('js/landskroon.js"', f'js/landskroon.js?v={VERSION}"'))

ICONS = {
    "arrow": '<svg class="button_arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
    "arrow-up-right": '<svg class="button_arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13L13 3M5 3h8v8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
    "glass": '<svg viewBox="0 0 12 16" aria-hidden="true"><path d="M2 1h8c.4 3.6-.6 6-4 6.5C2.6 7 1.6 4.6 2 1zM6 7.5V14M3 15h6" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>',
}

for page in sorted((SRC / "pages").glob("*.html")):
    raw = page.read_text()
    m = re.match(r"<!--(\{.*?\})-->\n", raw)
    meta = json.loads(m.group(1))
    body = raw[m.end():]
    out = partials["head"]
    for k, v in meta.items():
        out = out.replace("{{" + k + "}}", v)
    nav = partials["nav"]
    # aria-current on the active link
    nav = nav.replace(f'href="{meta["slug"]}.html"', f'href="{meta["slug"]}.html" aria-current="page"')
    out += body.replace("{{nav}}", nav).replace("{{footer}}", partials["footer"])
    for k, v in ICONS.items():
        out = out.replace("{{" + k + "}}", v)
    out = out.replace("{{hour}}", meta.get("hour", "08:00"))
    out += partials["scripts"]
    (ROOT / f'{meta["slug"]}.html').write_text(out)
    print("built", meta["slug"] + ".html")
