# TrekTrackr

Travel app for planning and managing itineraries when visiting a new city. Stops are shown on an interactive **Mapbox** map and can be tagged with activities.

**Live demo:** [trektrackr.netlify.app](https://trektrackr.netlify.app/) · **Backend:** [json-server-backend](https://github.com/Blitu82/json-server-backend)

<!-- TODO: add a screenshot or short GIF, e.g.
![TrekTrackr screenshot](public/screenshot.png)
-->

## Features

<!-- TODO: keep only what the app really does -->
- Browse and manage itineraries (stops with name, address and coordinates)
- Tag each stop with activities (cultural, culinary, adventure, historical tour, photography...)
- Interactive map showing the stops *(confirm)*
- Create / edit / delete itineraries and activities *(confirm)*

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| UI components | [Chakra UI](https://chakra-ui.com/) |
| Maps | [Mapbox](https://www.mapbox.com/) *(state which library: Mapbox GL JS / react-map-gl / Geocoding API...)* |
| Backend | [json-server](https://github.com/Blitu82/json-server-backend) REST API |
| Hosting | Netlify (frontend) |

## Data model

```jsonc
// itineraries
{ "id": 1, "name": "Lisbon Castle", "address": "R. Costa do Castelo",
  "latitude": 38.713909, "longitude": -9.1333476 }

// activities (many per itinerary)
{ "id": 1, "itineraryId": 1, "title": "cultural" }
```

Note: Mapbox expects coordinates as **[longitude, latitude]**, the reverse of the usual "lat, lng" order, so the app has to flip them when drawing markers.

## Getting started

### 1. Clone and install

```bash
git clone https://github.com/Blitu82/TrekTrackr.git
cd TrekTrackr
npm install
```

### 2. Start the backend

```bash
git clone https://github.com/Blitu82/json-server-backend.git
cd json-server-backend
npm install
# TODO: add the exact start command, e.g. npx json-server --watch db.json --port 5005
```

### 3. Add your Mapbox token

1. Create a free account at mapbox.com and copy a **public** access token (starts with `pk.`).
2. Copy `.env.example` to `.env` and fill it in:
   ```
   VITE_MAPBOX_TOKEN=pk.your_token_here
   VITE_API_URL=http://localhost:5005
   ```
3. Never commit `.env`, and never use a secret token (`sk.`) in frontend code.

### 4. Run

```bash
npm run dev
```

Having problems? See the **[troubleshooting guide](docs/TROUBLESHOOTING.md)**.

## Project structure

<!-- TODO: adjust to the real folders under src/ -->
```
.
├── public/               # static assets
├── src/                  # React components, pages, services
├── docs/TROUBLESHOOTING.md
├── .env.example
├── index.html
├── vite.config.js
└── package.json
```

## Decisions and lessons learned

<!-- TODO: 3-4 honest bullets, e.g.
- Why Chakra UI, why json-server for a prototype
- A bug you debugged (e.g. markers appearing in the wrong place because of lat/lng order) and how you found it
- What you would change for production (auth, database, tests, accessibility) -->

## Roadmap

- [ ] Tests for the main components
- [ ] User accounts and saved trips
- [ ] Route lines between stops (Mapbox Directions API)
- [ ] Replace json-server with a real database

## Contributors

Estanislau Mendes · [GitHub](https://github.com/estanislaumendes) · [LinkedIn](https://www.linkedin.com/in/estanislau-mendes)
Pablo García García · [GitHub](https://github.com/Blitu82) · [LinkedIn](https://www.linkedin.com/in/garpablo/)
