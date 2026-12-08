# 04 — Shot list (placeholders → photography and renders)

Every placeholder is numbered and tied to a shot below. For now they are the current site's own photographs, cropped and given one shared grade (`tools/grade_photos.py`) so they read as a set. The live site has no restaurant, event or lawn-setup imagery, so those slots borrow the closest farm or wine shot. The hour matters: each page lives at a time of day, so the light in each photograph should match it. Toggle the on-image notes with "Hide placeholder notes" in the footer.

| # | Shot (final) | Time / light | Placeholder now (from landskroonwines.com, graded) | Used on |
|---|---|---|---|---|
| 01 | Farmhouse across the dam, mountain behind | 18:00, low sun | `photo-estate-dam.webp` | **Home hero**, gallery |
| 02 | The Oak Lawn, oaks framing the mountain | 15:00–16:00 | `photo-driveway-lawn.webp` | Home paths + day, Events (Oak Lawn) |
| 03 | Long table on the lawn, festoon lights | 19:30–20:00 | `photo-reds-bar.webp` | Home (dinner), Events (Terrace), gallery |
| 04 | Vine rows in morning mist | 07:00–08:00 | `photo-valley-view.webp` | Home (vineyard), Farm (the land) |
| 05 | Dining room through the arched windows | 19:00 | `photo-red-pour.webp` | Dine hero, Home paths |
| 06 | Barrel cellar under brick arches | Tungsten | `photo-cellar-barrel.webp` | Dine (cellar table), Farm (cellar) |
| 07 | Top-down plate on linen | Window light | `photo-rose-table.webp` | Home (lunch), gallery |
| 08 | A glass of red against the setting sun | 18:15, backlit | `photo-red-pour.webp` | Events (celebrations), gallery |
| 09 | A single oak on the lawn | 08:00 | `photo-valley-view.webp` | Events (company days) |
| 10 | Paarl Mountain under stars | 22:00+ | `photo-mountain-panorama.webp` | Home (last glass) |
| 11 | Chairs set for a ceremony facing the mountain | 16:00–17:00 | `photo-farm-panorama.webp` | Events hero, weddings, Home (golden hour) |
| 12 | The homestead and oaks | 07:00–09:00 | `photo-homestead-oak.webp` | Farm hero, Home paths |

**Renders vs photographs:** the restaurant interior (05) and the event set-ups (03, 11) are renders until the space is built. Vineyard, mountain, oak and cellar shots (01, 02, 04, 06, 09, 10, 12) can be photographed now.

**Crop rules:** every frame must survive a tall arch crop (3:4, top rounded) and a wide 16:9 crop. Keep the subject in the centre third and the horizon in the lower half.

Regrade placeholders: `python3 tools/grade_photos.py <folder-of-originals>`.
