# 02 — Sitemap and content structure

Five pages plus a Webflow style guide. Contact is merged into Enquire (one fewer page, one calmer journey). The wine shop stays on landskroonwines.com and is linked from the nav, the dining page and the farm page.

| Page | File | Hour it lives at | Palette path |
|---|---|---|---|
| Home | `index.html` | The whole day | dawn → morning → noon → afternoon → golden → dusk → night |
| Dine | `dining.html` | 18:30 | golden → dusk → night |
| Lawns & Events | `events.html` | 13:00 | noon → afternoon → golden → dusk |
| The Farm | `about.html` | 06:30 | dawn → morning → noon → afternoon |
| Enquire | `enquire.html` | Now (live Paarl time) | set by the clock |
| Style guide | `style-guide.html` | — | morning |

Navigation: Dine · Lawns & Events · The Farm · Wines ↗ · [Enquire]. The nav clock shows the page's hour and a sun dial; on Enquire it is the real time in Paarl.

## Home
1. **Hero** — wordmark (blur-in letters), arch of Shot 04 opens to full bleed on scroll; overlay line + Book a table / Plan an event.
2. **Intro** — scroll-brightening statement; three figures (V generations · 40 min from Cape Town · 3 event spaces).
3. **Three paths** — Dine (19:30), Lawns & Events (15:00), The Farm (08:00).
4. **A day at Landskroon** — sticky image stack + seven hours (08:00 vines → 22:30 last glass). Page colour follows. Links into menus, lawns and booking.
5. **The name** — "Landskroon: the crown of the land."
6. **CTA** — Book a table / Plan an event.

## Dine
Hero (arch) → The kitchen (statement) → **Menus** (tabs: Lunch, Dinner, Sunday table, By the glass; dietary key; PDF link) → Private dining: the cellar table → Wines from our cellar (8, link to shop) → Good to know (hours, children, access) → CTA.

## Lawns & Events
Hero → The setting → **Three spaces** (Oak Lawn, Mountain Lawn, Terrace with capacities) → What we host (weddings, celebrations, company days) → How a day runs (timeline) → Gallery (scroll-snap) → FAQ (5) → CTA.

## The Farm
Hero → The name → **The De Villiers family I–V** → The land → The cellar (shop link) → Visit (tasting room, restaurant, cottage) → CTA.

## Enquire
Live time line → tabs **Book a table · Plan an event · Something else** (deep-linkable: `#dine`, `#event`, `#general`) → aside with address, directions, map, phone and hours. Each form validates inline and ends in a confirmation that repeats what was sent.

## CMS — only where it earns its place
| Collection | Why | Fields |
|---|---|---|
| **Menus** | Client updates seasonally | Name (Lunch…), Order, Intro, Price note, PDF (file) |
| **Dishes** | Dishes change weekly | Name, Menu (ref), Course (option: To start / From the fire / To finish / Course I–V), Description, Price, Diet tags (multi-option V/VG/GF), Wine pairing (ref → Wines), Order |
| **Wines** | Shared by menus, pairings and the farm page | Name, Style (White/Rosé/Red/Fortified), Glass price, Bottle price, Shop URL |

Everything else stays static: spaces, FAQ and timeline change rarely, and keeping them static keeps the hosting plan small. If the client later wants an events calendar, add an **Events** collection then (Name, Date, Image, Summary, Booking link).

## Content still needed from the client
- Family history for generations I–V (names, dates, photographs) — copy is placeholder and dates are deliberately left out.
- Real names and capacities for the event spaces.
- Opening hours, menus, prices, chef name.
- Enquiry email addresses (restaurant vs events) for Webflow form routing.
- Confirmation that the restaurant trades as "Landskroon" (or its own name).
