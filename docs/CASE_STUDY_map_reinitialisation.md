# Case study: the map was re-created on every change

> **Draft: measure and fill in the `[...]` values before publishing.**

## Symptom
Every time a stop was added, the map flickered and jumped back to the initial view, and the page seemed to reload tiles. [Describe what you observed.]

## Investigation
1. Opened the Network tab (filter: `api.mapbox.com`) and added one stop. [Number of requests for style, tiles and sprites after adding a stop: `[N]`.]
2. Read `src/pages/Map.jsx`: the effect that creates the map depended on `[geoJson, route, mapStyle]`, so it ran `new mapboxgl.Map()` and `map.remove()` whenever any of them changed. Adding a stop changes `geoJson`, then the route changes `route`: two map re-creations per added stop.
3. The component kept `lng`, `lat` and `zoom` in state only to "recentre" the map when it was re-created, which was a workaround for the same problem.

## Root cause
Map creation and data updates were handled in one effect. Each re-creation:
- resets the user's pan and zoom,
- re-downloads style and tiles,
- counts as a new **map load** (the unit Mapbox GL JS usage is billed in, see the current pricing page).

## Fix
- Create the map once (empty dependency array).
- Update data with `source.setData(...)`.
- Switch light/dark with `map.setStyle(...)` and re-add layers on the `style.load` event.
- Let the geocoder fly to the selected result instead of re-creating the map.

## Result
[Requests after adding a stop: before `[N]`, after `[M]`. The view is preserved. Map loads per session: before `[A]`, after `[B]`.]

## Takeaways
- Treat the map as a long-lived object; React state should drive *data*, not map construction.
- Reproduce with the Network tab before changing code, and verify with the same measurement afterwards.
