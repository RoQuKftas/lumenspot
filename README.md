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
  visitor's timezone. Date picker + 05:00–22:00 slider (5-minute steps) + jump buttons for morning
  golden hour, solar noon, evening golden hour and blue hour.
- **Light drives the 3D city** — `map.setLight({ anchor: 'map', position: [r, azimuth, polar] })`
  takes the sun's compass azimuth (0° = due north, clockwise) and its polar angle (0° = overhead)
  directly, and the colour follows the sun's colour temperature: amber at golden hour, white at
  noon, blue at blue hour, deep blue at night. `map.setSky()` follows the same phase.
- **Drawn on the map** — sun ray + light fan toward the sun, the day's sun-path arc projected on a
  ground ring, sunrise/sunset ticks, a sun disc, and a subject **shadow polygon** built from the
  footprint and height (`length = height / tan(altitude)`, direction opposite the sun).
- **Click anywhere** — the sun altitude, azimuth, phase and that day's evening golden hour are
  computed for the clicked coordinate, and it can be saved as "my spot".
- 13 curated spots in 8 cities with EXIF presets and shooting tips, KO/EN toggle, showroom voting
  + leaderboard, lessons and a shooting streak (all stored in `localStorage`).
- pSEO: `?city=seoul` views, a static city page per city under `cities/`, `sitemap.xml`,
  `robots.txt`, canonical/hreflang/OG tags and JSON-LD (`WebApplication`, `FAQPage`, `CollectionPage`).

## Files

```
index.html            app shell (UI + static copy for search engines)
css/styles.css        theme
js/sun.js             timezone-aware solar position + light/sky/phase model
js/map.js             MapLibre init, sun overlay layers, shadow projection, markers
js/app.js             state, i18n, panels, community, pSEO routing
js/spots-data.js      generated data bundle (do not edit)
data/spots.json       single source of truth for cities + spots
build.py              writes js/spots-data.js, cities/*.html, sitemap.xml, robots.txt
vendor/               maplibre-gl 5.24.2, suncalc 1.9.0 (vendored, no CDN)
```

## Run locally

```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

## Rebuild static pages

```bash
python3 build.py
```

## Deploy

GitHub Pages serves the `main` branch root (Settings → Pages → Deploy from a branch → `main` / root).
`BASE` in `build.py` holds the canonical origin.

## Notes and limits

- The shadow polygon is a **geometric projection**: terrain, hills and neighbouring buildings are
  not subtracted, and MapLibre's own light does not cast real shadows (`shadow-intensity` is not
  implemented in any SDK yet).
- Map data © OpenStreetMap contributors, tiles by [OpenFreeMap](https://openfreemap.org)
  (OpenMapTiles schema), rendering by [MapLibre](https://maplibre.org). Solar maths by
  [SunCalc](https://github.com/mourner/suncalc) (BSD-2).
