# LumenSpot — 3D golden-hour map

A web app that puts the **real sun** on a 3D map. Pick a photo spot, pick a date and an hour,
and the extruded buildings are lit from the sun's actual compass bearing and altitude while the
sun's ray, its day-long path and the subject's cast shadow are drawn on the map itself.

**Live:** https://roqukftas.github.io/lumenspot/

## What it does

- **3D map, no API key** — MapLibre GL JS 5 + OpenFreeMap `liberty` vector tiles with
  `fill-extrusion` buildings, default view `pitch: 55`.
- **Real solar position** — SunCalc is wrapped in a timezone-aware layer, so every time shown is
  the *local* time of the spot (Asia/Seoul, Asia/Tokyo, Europe/London, America/New_York), not the
  visitor's timezone. Date picker with ‹ › day buttons + 05:00–22:00 slider (5-minute steps) + jump
  buttons for morning golden hour, solar noon, evening golden hour and blue hour. The slider track
  itself is drawn from that day's real light windows (night → blue → golden → day → …), and when the
  picked date is the spot's own today, the panel counts down to the next golden hour.
- **A spot opens at its own light** — opening a spot from the list, a city chip or a map marker sets the date to that spot's local today and the clock to its evening golden hour (London's 15:23 in December, not Seoul's 16:58), so an overseas spot never opens after dark. The morning-golden / noon / evening-golden / blue-hour buttons carry that phase to the next spot you open; as soon as you drag the slider or pick a date yourself, your exact date and hour are kept when you switch spots. City-page links (`?city=tokyo&spot=shibuya#map`) and the URL restore the same way.
- **Share any moment** — the share button in the light panel copies a link that carries the spot,
  date, hour (and language), e.g. `?spot=fushimi&date=2026-12-21&t=16:53`; the app restores it, and
  the address bar is kept equal to that link (`history.replaceState`) as you change spot, date or hour,
  so a reload or a copied URL keeps the moment on screen. The canonical link stays clean (no date/hour).
- **Saved spots & filters** — city and category chips wrap so every city is one tap away, plus a
  ★ saved chip that lists the spots you starred (`localStorage`). Search, city and category filters
  can be cleared from the empty state in one press.
- **Light drives the 3D city** — `map.setLight({ anchor: 'map', position: [r, azimuth, polar] })`
  takes the sun's compass azimuth (0° = due north, clockwise) and its polar angle (0° = overhead)
  directly, and the colour follows the sun's colour temperature: amber at golden hour, white at
  noon, blue at blue hour, deep blue at night. `map.setSky()` follows the same phase.
- **Drawn on the map** — sun ray + light fan toward the sun, the day's sun-path arc projected on a
  ground ring, sunrise/sunset ticks, a sun disc, and a subject **shadow polygon** built from the
  footprint and height (`length = height / tan(altitude)`, direction opposite the sun). The overlay
  sits above the extruded buildings (under the labels) and its radius is fitted to the free map
  area between the panels, so the arc and sun disc stay on screen at every viewport.
- **Click anywhere** — the sun altitude, azimuth, phase and that day's evening golden hour are
  computed for the clicked coordinate, and it can be saved as "my spot".
- **Building shadows from real footprints** — every building polygon in the vector tiles is read
  from the `building` source-layer with its own `render_height` (falling back to `height`, `levels`
  or a class default), extruded along the anti-sun direction by `h / tan(altitude)` and unioned
  with polygon-clipping into a single silhouette, so overlapping shade never double-darkens. Long
  shadows are capped at 5.5× the building height and 350 m, and clipped to a 2.6 km box, and the
  layer is drawn *under* the extrusions so a wall occludes what it would block. It is recomputed
  on every time-slider step (debounced 70 ms) and can be toggled from the map legend or the light
  panel. The light panel's own shadow readout uses the same caps as the drawn polygon.
- **Photography academy** — a 4-chapter, 12-lesson course (colour temperature, sun-altitude bands,
  golden/magic/blue windows, front/side/back light, timing a shot with building shadows, exposure,
  aperture-shutter-ISO, CPL/ND, presets by spot type, a three-minute checklist), KO/EN, with live
  diagrams computed from the current sun (colour-temperature marker, altitude bands, shadow-length
  geometry). The lesson that matches the light you are looking at is highlighted, and the light
  panel opens it in a modal.
- 13 curated spots in 8 cities with EXIF presets and shooting tips, KO/EN toggle, showroom voting
  + leaderboard, lessons and a shooting streak (all stored in `localStorage`).
- Mobile: a ☰ section menu in the sticky top bar; map controls (zoom, scale, attribution) are
  themed dark and the attribution folds to its (i) button after load.
- pSEO: `?city=seoul` views, a static city page per city under `cities/` (KO + EN via `?lang=en`,
  hreflang alternates), `sitemap.xml`, `robots.txt`, canonical/hreflang/OG tags and JSON-LD
  (`WebApplication`, `FAQPage`, `CollectionPage`).
- **Golden-hour city pages (100 cities × KO/EN/JA = 300 pages)** — `golden-hour/<slug>/<lang>/`
  plus hub pages `golden-hour/` (KO), `/en/`, `/ja/`. Each page is rendered at build time from
  real solar maths (today's sunrise, sunset, morning/evening golden and blue hour, solar noon,
  noon altitude, sunset azimuth and a 1.7 m shadow length; a 7-day table; a 12-month sunrise/sunset
  table) and a small script refreshes the times for the visitor's own *today* in the city's time
  zone. Each page has canonical + hreflang (ko/en/ja/x-default), OG/Twitter meta, JSON-LD
  (`WebPage`, `FAQPage`, `BreadcrumbList`) and a "Open on the 3D map" button that deep-links the
  app (`?city=…` for the curated spots, otherwise `?lat=&lng=&tz=&name=`).
- **7-day golden-hour calendar + light score + share card** — a section under the map follows the
  selected spot (or any point clicked on the map / opened by coordinates) and shows the next 7 days
  of sunrise, sunset, golden and blue hour, plus a 0–100 *light score* that combines the golden
  hour length (astronomy) with cloud cover, precipitation and visibility from the free Open-Meteo
  API (key-free, CORS-enabled; if the fetch fails the table falls back to astronomy only and says
  so). The best day gets a badge. A share link copies the current URL, and "share card PNG"
  renders a 1200×630 canvas card that downloads as an image. The same module (`js/golden7.js`)
  powers the city pages and their share buttons.
- **Night / sky mode** — a toggle in the light panel opens a moon block computed for the selected
  date and time at the place: phase name + lit fraction with an SVG moon glyph, moon altitude and
  azimuth, moonrise/moonset for the local calendar day, the astronomical-night window (sun below
  −18°), a "good for stars?" verdict from moon brightness during that window, the next full and
  new moon dates, and a link to the Light Pollution Map at the same coordinates.
- **Embed widget** — `embed/` is a generator (city, size and language pickers, live preview,
  copyable `<iframe>` snippet) and `embed/widget.html` is the lightweight widget itself (SunCalc +
  sun.js + a ~20 KB city list, no map library): today's sunrise/sunset, golden and blue hour, a
  day-phase bar with a "now" marker and a countdown to the next golden hour, in KO/EN/JA.

## Files

```
index.html            app shell (UI + static copy for search engines)
css/styles.css        theme (+ night-mode block)
css/golden7.css       shared 7-day calendar table styles (app + city pages)
css/guide.css         golden-hour city pages, hub and embed generator
js/sun.js             timezone-aware solar position + light/sky/phase model
js/map.js             MapLibre init, sun overlay layers, shadow projection, markers
js/app.js             state, i18n, panels, academy, community, pSEO routing, calendar, night mode
js/academy.js         photography course data (chapters, lessons, recommendation)
js/golden7.js         7-day astronomy + Open-Meteo light score + share card (KO/EN/JA)
js/golden-page.js     runtime for the static golden-hour city pages
js/spots-data.js      generated data bundle (do not edit)
js/world-cities-data.js  generated 100-city list for the embed widget (do not edit)
data/spots.json       single source of truth for curated cities + spots
data/world-cities.json  100 world cities (KO/EN/JA names, lat/lng, IANA tz, region)
solar.py              build-time port of SunCalc (checked against js/sun.js)
build.py              writes js/spots-data.js, cities/*.html, sitemap.xml, robots.txt, calls build_world
build_world.py        writes golden-hour/<slug>/<lang>/ (300), golden-hour/{,en/,ja/} hubs, embed data
embed/index.html      widget generator (pick city/size/language, copy iframe snippet)
embed/widget.html     the iframe widget itself
golden-hour/          generated static pages (do not edit)
vendor/               maplibre-gl 5.24.2, suncalc 1.9.0, polygon-clipping 0.15.7 (vendored)
```

## Run locally

```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

## Rebuild static pages

```bash
python3 build.py      # 8 city guides + 300 golden-hour pages + 3 hubs + sitemap
```

The build is offline: the city pages carry an astronomy snapshot for the build date and the
browser refreshes it for today's date, layering the Open-Meteo forecast into the light score
(falling back to astronomy-only if the API cannot be reached). `solar.py` mirrors the SunCalc
formulas in `vendor/suncalc.js` minute for minute, so the static HTML and the JavaScript agree.

## Deploy

GitHub Pages serves the `main` branch root (Settings → Pages → Deploy from a branch → `main` / root).
`BASE` in `build.py` holds the canonical origin.

## Notes and limits

- Building shadows use the footprint and height in the tiles, so accuracy follows OpenMapTiles:
  buildings with no `height` tag fall back to a class default, and terrain, trees and bridges are
  not subtracted.
- The spot marker's own shadow polygon is a **geometric projection**: terrain, hills and
  neighbouring buildings are not subtracted, and MapLibre's own light does not cast real shadows
  (`shadow-intensity` is not implemented in any SDK yet).
- Map data © OpenStreetMap contributors, tiles by [OpenFreeMap](https://openfreemap.org)
  (OpenMapTiles schema), rendering by [MapLibre](https://maplibre.org). Solar maths by
  [SunCalc](https://github.com/mourner/suncalc) (BSD-2).
