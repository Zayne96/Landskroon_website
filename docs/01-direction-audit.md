# 01 — Direction audit

**Verdict: Golden Hour, carrying Kroon's arch hero and heritage typography.** Terroir is parked; its contour line survives as a single footer drawing.

## 1. What we audited

| Source | What we looked at |
|---|---|
| landskroonwines.com (current site) | Structure, content, booking, imagery |
| Babylonstoren, Laborie, Groot Constantia, Zorgvliet, Vergenoegd Löw | How Cape estates present dining, lawns and events |
| Awwwards wine SOTDs (Bertani, Conti Ducco, Feudi di San Gregorio, Pasqua, Rupert & Rothschild, Gini Vini) | What "award-level" looks like in the category |

## 2. Findings

**The current site is a wine shop, not a venue.** Elementor build; nav is Home / History / Media / Visit Us / Cottage / Contact / Shop. No restaurant, lawns, events or booking anywhere. Most product images are placeholders. Its real assets are the story (five generations of the De Villiers family, the south-western slopes of Paarl Mountain, the view towards Table Mountain) and the wine range.

**Guests already love the feeling, not the polish.** Third-party reviews describe the farm as uncommercialised, nostalgic and genuine, with views as the hero. The repositioning must add value without losing that warmth. That rules out cold, gallery-minimal luxury.

**Local estates all sound the same.** "Nestled", "rolling lawns", "ancient oaks", "endless vineyards", "packages on request". Layouts are listing-style; event info hides behind PDFs and "contact us".

**Booking is fragmented across the category.** Babylonstoren runs separate widgets per venue (ResDiary, Acuity, own pages), with booking blocks repeated on the homepage. Our enquiry-form-only model is an advantage: one calm Enquire page, two paths.

**Award-level wine sites lean on black + gold.** Bertani, Conti Ducco and Feudi all carry the same #ECD06F gold. Those sites are also mostly European cellars selling bottles, not venues selling days out. Imitating them makes Landskroon look like a wine label, not a place to spend a day.

## 3. Scoring the three directions

Weighted against the brief. 1–5 per criterion.

| Criterion (weight) | Kroon | Golden Hour | Terroir |
|---|---|---|---|
| Sells venue, dining, lawns — the brief (×3) | 3 | **5** | 3 |
| Keeps the "genuine, nostalgic" warmth (×2) | 4 | **5** | 3 |
| Stands apart from category clichés (×2) | 3 | **5** | 4 |
| Works on placeholder imagery now (×2) | 4 | **4** | 3 |
| Fits 35 h build (×2) | **5** | 4 | 3 |
| Mobile performance and accessibility (×1) | 5 | 4 | 4 |
| **Weighted total (/60)** | 46 | **56** | 40 |

## 4. Why Golden Hour, and what it borrows

- **The idea:** every page lives at an hour of the farm's day. The Farm is morning, Lawns & Events is afternoon, Dining is evening, Enquire is *now* (live Paarl time). The home page travels through the whole day as you scroll. The colour of the page *is* the time.
- **From Kroon:** the arched hero opening (echoes the estate's gabled, arched architecture), Roman-numeral generations, small-caps-free restraint in type.
- **From Terroir:** a single hairline drawing of the mountain ridge in the footer, drawn on scroll.
- **Rejected on purpose:** black + gold, cream + serif + rust, WebGL cursors and trails, horizontal-scroll storytelling that hides booking.

## 5. Risks and how the build handles them

| Risk | Mitigation |
|---|---|
| Colour shifting makes text illegible mid-transition | Text colour flips at the luminance crossover (L ≈ 0.18), so contrast never drops below 4.5:1 |
| Motion sickness / reduced-motion users | No smooth scroll, no splits, instant theme steps under `prefers-reduced-motion` |
| Placeholders look empty | Art-directed SVG placeholders per shot, each tied to the shot list (`docs/04-shot-list.md`) |
| Budget creep | One signature (day cycle) + one global motion kit; every other effect is native Webflow or CSS |
