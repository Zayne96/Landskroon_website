# 03 — Webflow build notes

The prototype is plain HTML/CSS/JS written to map straight into Webflow. Classes follow Client-First; motion is driven by custom attributes read by one global script.

## Setup (≈2 h)
1. **Fonts** — Newsreader (Webflow's built-in Google Fonts, or upload `fonts/newsreader-*` for the optical-size axis) and Instrument Sans (upload `fonts/`). Both are OFL.
2. **Variables** — create the colour collection from `:root` in `css/landskroon.css` (`color-linen` … `color-vine`). Create three more variables, `day-bg`, `day-ink` and `day-accent`. The page colour reads from these, and the script writes to them.
3. **Global classes** — `padding-global`, `container-large/medium/small`, `padding-section-large/medium`, `heading-style-*`, `text-size-*`, `text-label`, `text-hour`, `button` (+ `is-secondary`, `is-small`, `is-light`), `text-link`, `media` (+ `is-arch`), `media_tag`.
4. **Custom code (site-wide, before `</body>`)** — GSAP core, ScrollTrigger, SplitText, DrawSVG (all free since 3.13), Lenis, then the contents of `js/landskroon.js`. Use the jsDelivr CDN URLs for the same versions (gsap 3.13.0, lenis 1.3.30) instead of the `vendor/` files.
5. **Head code** — the 4-line failsafe script from `src/partials/head.html` and `class="js-motion"` on `<html>` (add via a small inline script: `document.documentElement.classList.add('js-motion')`).
6. **Body attributes per page** — `data-palette` and `data-hour` on the Body (Page settings → custom attributes); Enquire also gets `data-live-time`.

## Interactions

| # | Interaction | Where | Native or code | How |
|---|---|---|---|---|
| 1 | **The day** (page colour + nav clock follow the hour) | All pages | Custom code | Add `data-palette-section`, `data-palette`, `data-hour` to sections. ScrollTrigger fires at 55% of the viewport; JS tweens `--day-bg/ink/accent` on `body`. Text flips at luminance 0.179, so contrast stays ≥ 4.5:1 mid-tween. The footer finishes the day for short final sections. |
| 2 | **"First light" hero** | Home | Custom code | Load: the photo opens from a 1px horizon line (`clip-path: inset(49.6% 0 49.6% 0)` → `inset(0)`, 1.9s expo.inOut), settles from 1.22× scale while a dark veil lifts, then the wordmark rises letter by letter (SplitText chars with mask) and the meta rule draws out from the centre. Scroll: photo drifts at a slower rate (yPercent 0 → 16), content lifts and fades. Nav stays light over the hero (`has-hero` on body, `is-past-hero` toggled by script). Native alternative for the load: a Webflow page-load interaction can do the clip, scale and split text. |
| 2b | **Split hero** (inner pages) | Dine, Events, Farm | Native layout + code | 2-column grid (46/54) at 100svh: page colour + bottom-aligned type on the left, photo flush to the right edge and bottom. Load: photo wipes up from the bottom (`clip-path` inset 100% → 0) and settles from 1.15×, title lines rise (SplitText), copy fades up, rule draws left → right. Phones: photo fills the screen behind the type, nav turns light. A Webflow page-load interaction can do all of it natively; the scroll drift is a native "while scrolling" move on the figure. |
| 3 | **A day at Landskroon** sticky stack | Home | Native sticky + code | Left column `position: sticky`; images stacked absolutely. Each `[data-day-step]` toggles `is-active` on the matching image (CSS opacity transition). On mobile the stack hides and each step shows its own image. |
| 4 | Masked line reveal | Headings | **Native** (Webflow GSAP split text) or code | `data-split="lines"`. Native: Interactions → Scroll into view → Split text by lines, move Y 110% → 0, stagger 0.09, expo out. |
| 5 | Blur-in letters | Home wordmark | **Native** split text | Split by chars, opacity 0 → 1, blur 14px → 0, Y 35% → 0, stagger 0.055. |
| 6 | Words brighten as you read | Intro statements | Custom code | `data-scroll-reveal`: SplitText words at 0.2 opacity, scrubbed to 1 between 80% and 50% of the viewport. |
| 7 | Fade up | Cards, paragraphs | **Native** | Scroll into view, Y 2rem → 0, opacity 0 → 1, 1.2s expo out. |
| 8 | Image parallax | Large images | **Native** | While scrolling in view, image Y −7% → 7% with scale 1.16. |
| 9 | Cursor label | Cards, CTAs | Custom code | `data-cursor="View"`; `gsap.quickTo` follows the pointer, scales in on hover. Fine pointers only. |
| 10 | Footer ridge draws | Footer | Custom code | DrawSVG on the ridge path, scrubbed as the footer enters. |
| 11 | Smooth scroll | Global | Custom code | Lenis, synced to ScrollTrigger. Off for reduced motion. |
| 12 | Tabs (menus, enquiry) | Dine, Enquire | Native Tabs or code | Webflow Tabs work for menus. Enquire uses the coded version for `#dine/#event/#general` deep links. |
| 13 | FAQ | Events | Native | `details/summary` in an Embed, or Webflow Dropdown. |
| 14 | Gallery | Events | Native | Flex row, `overflow-x: auto`, scroll-snap; prev/next buttons call `scrollBy` (code). |
| 15 | Forms | Enquire | Native form + code | Webflow form for submission and routing; `data-enquiry-form` layer adds inline errors and a confirmation summary. Hook the summary to Webflow's success state. |

**Reduced motion:** no Lenis, no splits, instant colour steps, hero shown fully open with no intro. Same when scripts fail, via the `js-motion` failsafe.

## Performance budget
- Fonts: ~105 KB woff2, preloaded.
- JS: GSAP + plugins + Lenis ≈ 150 KB min (≈55 KB gzipped) + kit 23 KB (≈7 KB gzipped).
- No WebGL, no video in the mock-up. Placeholder photos are WebP, graded, max 2000px. Real photography: export WebP at 2400px max, `loading="lazy"` below the fold, `fetchpriority="high"` on the hero only.

## Hour budget (against 35 h)
| Block | Hours |
|---|---|
| Setup, variables, global classes | 3 |
| Nav, menu, footer components | 3 |
| Home (incl. arch hero + day sequence) | 8 |
| Dine (incl. menu CMS) | 5 |
| Lawns & Events | 5 |
| The Farm | 3 |
| Enquire (forms, routing) | 4 |
| QA: mobile, accessibility, reduced motion | 3 |
| **Total** | **34** |
