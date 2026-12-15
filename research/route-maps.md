# Research: showing trek route maps

Ticket: #9 · Researched 2026-12-15

## Summary
1. Per route: an instant static WebP preview, plus a tap-to-load Leaflet map (OpenTopoMap/OSM tiles) with a self-hosted GPX track and elevation profile.
2. Record GPX tracks yourself (Lala/a helper walks each route with OsmAnd or Strava). Don't copy Wikiloc/AllTrails tracks: uploaders own them.
3. Skip Google My Maps (heavy, poor on slow phones). MapLibre/OpenFreeMap is overkill here.

## Options
| Option | Cost/upkeep | Slow phones | Notes |
|---|---|---|---|
| Leaflet + raster tiles + GPX | Free, no key; add a .gpx per route | ~42 KB JS + visible tiles | OSM tile policy: credit OSM, no prefetch/offline. OpenTopoMap has contours (CC-BY-SA). |
| Elevation profile | leaflet-elevation (pulls d3) or lighter leaflet-gpx | Load only on open | Makes difficulty tangible |
| MapLibre + OpenFreeMap | Free, no key | ~800 KB+, WebGL | Overkill |
| Google My Maps | Easy editing | Heavy iframe, mobile scroll issues | No elevation, Google branding |
| Static image | One-off | Best (~100 KB WebP) | Not interactive; great preview, printable, shareable on WhatsApp |

## GPX sources
- Wikiloc/Komoot/AllTrails have Sapa routes (Ta Van–Lao Chai, Cat Cat…) but tracks belong to uploaders; use only to cross-check.
- OSM paths are ODbL (reusable with attribution); Sapa coverage is patchy.
- **Best:** record your own with OsmAnd/Strava, simplify in gpx.studio (200–500 points, <30 KB), add waypoints (pickup, lunch, homestay). Don't pin private homes without consent; note rainy-season changes.

## Recommendation
Static WebP preview + distance/climb/difficulty badges → "Show interactive map" lazy-loads Leaflet + OpenTopoMap (OSM fallback) + GPX + elevation → "Download GPX" link for offline apps. Tile URL in one config line. Zero cost.

## Sources
- https://operations.osmfoundation.org/policies/tiles/
- https://wiki.openstreetmap.org/wiki/OpenTopoMap
- https://openfreemap.org
- https://www.npmjs.com/package/@raruto/leaflet-elevation
- https://github.com/mpetazzoni/leaflet-gpx
- https://developers.google.com/maps/documentation/embed/quick-reference
