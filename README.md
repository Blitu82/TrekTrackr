# TrekTrackr

Travel app for planning an itinerary in a new city. Search for places, save them as stops, and see them on an interactive **Mapbox** map with a walking route between them.

**Live demo:** [trektrackr.netlify.app](https://trektrackr.netlify.app/) · Optional backend: [json-server-backend](https://github.com/Blitu82/json-server-backend)

> Student project built at Ironhack. By default the app runs in **demo mode**: it starts with four example stops in Lisbon and saves your changes in the browser (localStorage), so no backend is needed.

![TrekTrackr screenshot](public/trektracker_app.png)

## Features

- **Place search** with the Mapbox Geocoder: pick a result and it is saved as a stop.
- **Interactive map** (Mapbox GL JS) with a marker for every stop and a hover popup with name and address.
- **Walking route** through all stops, calculated with the Mapbox Directions API.
- **3D buildings** at high zoom levels.
- **Light / dark map style** that follows the app's colour mode.
- **Activities** (cultural, culinary, adventure...) that can be added to or removed from each stop, and stops can be deleted.

## Mapbox services used

| Service | Used for |
|---|---|
| Mapbox GL JS | Rendering the map, markers, route line and 3D buildings |
| Geocoding (via `@mapbox/mapbox-gl-geocoder`) | Search bar |
| Directions API (`mapbox/walking`) | Route between stops |
| Styles API (`streets-v12`, `dark-v11`) | Light and dark basemaps |

## Tech stack

React + Vite · [Chakra UI](https://chakra-ui.com/) · Mapbox · browser storage (demo mode) or a json-server REST backend · Netlify

## Data model

```jsonc
// itinerary (one document per stop)
{ "id": 1, "name": "Lisbon Castle", "address": "R. Costa do Castelo",
  "latitude": 38.713909, "longitude": -9.1333476 }

// activities (many per stop)
{ "id": 1, "itineraryId": 1, "title": "cultural" }
```

Mapbox expects coordinates as **[longitude, latitude]**, the reverse of the usual "lat, lng" order.

## Getting started

```bash
git clone https://github.com/Blitu82/TrekTrackr.git
cd TrekTrackr
npm install
cp .env.example .env     # then add your Mapbox public token
npm run dev
```

1. Create a free account at mapbox.com and copy a **public** token (starts with `pk.`).
2. Put it in `.env` as `VITE_MAPBOX_KEY`. Restrict it by URL in your Mapbox account (`http://localhost:5173` for local use, plus your deployed site).
3. That is all you need: without `VITE_API_URL` the app runs in demo mode.

### Optional: use the json-server backend
Run [json-server-backend](https://github.com/Blitu82/json-server-backend) and set `VITE_API_URL` (for example `http://localhost:5005`) in `.env`. When deployed, the backend must be served over **https**. <!-- TODO: add the backend's start command -->

`src/api.js` is the only file that knows where data lives, so the rest of the app is the same in both modes.

Having problems? See the **[troubleshooting guide](docs/TROUBLESHOOTING.md)**.

## Deploying to Netlify

1. New site from Git → choose this repository. Build command `npm run build`, publish directory `dist`.
2. Add `VITE_MAPBOX_KEY` (and `VITE_API_URL` only if you host your own backend over **https**) under *Site configuration → Environment variables*, then redeploy.
3. `public/_redirects` makes direct links such as `/about` work.

## Contributors

Estanislau Mendes · [GitHub](https://github.com/estanislaumendes) · [LinkedIn](https://www.linkedin.com/in/estanislau-mendes)
Pablo García García · [GitHub](https://github.com/Blitu82) · [LinkedIn](https://www.linkedin.com/in/garpablo/)
