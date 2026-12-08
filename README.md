# Landskroon — Restaurant & Lawns · website prototype

Working prototype for the Landskroon website by Inhouse Design Studio. Five pages plus a Webflow style guide, built as plain HTML/CSS/JS so it maps one-to-one into Webflow.

**Direction: Golden Hour.** Every page lives at an hour of the farm's day: The Farm is morning, Lawns & Events is afternoon, Dine is evening, Enquire is *now*. The home page travels through the whole day as you scroll, and the page colour is the time.

## Pages
| Page | File |
|---|---|
| Home | `index.html` |
| Dine (menus, cellar table, wines) | `dining.html` |
| Lawns & Events (spaces, occasions, timeline, gallery, FAQ) | `events.html` |
| The Farm (name, five generations, land, cellar, visit) | `about.html` |
| Enquire (table, event, general; merges Contact) | `enquire.html` |
| Style guide (Client-First) | `style-guide.html` |

## Run locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```
GitHub Pages: serve from the repo root on `main`.

## Edit
Pages are assembled from `src/` so the nav and footer stay identical everywhere:
```bash
python3 tools/build.py              # src/pages + src/partials → *.html
python3 tools/grade_photos.py <dir>  # crop + grade placeholder photos → images/photo-*.webp
```
Edit `src/`, not the root `.html` files.

## Structure
```
css/landskroon.css      tokens (→ Webflow Variables), utilities, components
js/landskroon.js        attribute-driven motion + behaviour kit
vendor/                 GSAP 3.13 (+ScrollTrigger, SplitText, DrawSVG), Lenis 1.3
fonts/                  Newsreader, Instrument Sans (OFL)
images/                 placeholder photos from the current site, graded
src/                    page sources and shared partials
docs/                   audit, sitemap, Webflow build notes, shot list
```

## Docs
1. [Direction audit](docs/01-direction-audit.md): why Golden Hour
2. [Sitemap and content](docs/02-sitemap-and-content.md): pages, CMS, content still needed
3. [Webflow build notes](docs/03-webflow-build-notes.md): every interaction, native vs code, hour budget
4. [Shot list](docs/04-shot-list.md): what each placeholder becomes

Sample copy, prices, hours and capacities are flagged on the page with a dot (hide them with "Hide placeholder notes" in the footer).
