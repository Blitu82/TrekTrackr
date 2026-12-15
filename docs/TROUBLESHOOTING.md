# Troubleshooting

Common problems when running TrekTrackr and how to diagnose them. Start with the browser's **Console** and **Network** tabs (F12): most issues show up there.

## 1. The map area is blank or grey
| Likely cause | How to check / fix |
|---|---|
| `mapbox-gl.css` not loaded | It is imported at the top of `src/pages/Map.jsx`. Without it the map renders broken or invisible. |
| The container has zero height | Inspect the map container: if its height is 0 px, give the parent an explicit height (e.g. `100vh`). |
| Invalid or missing token | Console shows an access-token error, or the Network tab shows `401` on `api.mapbox.com`. |

## 2. `401 Unauthorized`
The token is missing, mistyped or revoked. Check that `.env` contains `VITE_MAPBOX_KEY=pk....`.

## 3. `403 Forbidden`
The token has **URL restrictions** and your current address is not on the list (for example, it works on `localhost` but not on the Netlify site). Add the site's URL to the token's allowed URLs.

## 4. "Mapbox access token not found" message / token is `undefined`
- The variable must be named exactly `VITE_MAPBOX_KEY`; Vite only exposes variables that start with `VITE_`.
- Restart `npm run dev` after editing `.env`.
- On Netlify, set the variables under *Site configuration → Environment variables* and **redeploy**; a local `.env` is not uploaded.

## 5. Markers or the route are in the wrong place
Mapbox uses **[longitude, latitude]**. Passing `[latitude, longitude]` puts Lisbon (38.7, -9.1) in the wrong place. Check the order wherever coordinates are built.

## 6. The route does not appear
| Cause | Check |
|---|---|
| Fewer than 2 stops | A route needs at least two points. |
| More than 25 stops | The Directions API limit is 25 coordinates per request; the app shows a warning. |
| `NoRoute` or `422` response | Open the request in the Network tab. Points may not be reachable on foot (for example, across water) or coordinates may be invalid. |
| `429 Too Many Requests` | Rate limit reached; wait and retry. |

## 7. Search results show "undefined" or "n/a" as the address
Only some results (addresses, some POIs) have an `address` property. The app falls back to the full place name; if you still see it, inspect the geocoder result in the console.

## 8. The list of stops is empty / network errors
- **Demo mode** (no `VITE_API_URL`): data lives in the browser. A private window, cleared site data or another browser starts again from the four example stops.
- **Backend mode:** open the backend URL in the browser (for example `.../itinerary`). Does it answer?
- Check `VITE_API_URL`.
- A site served over `https` (Netlify) cannot call an `http://localhost` API: browsers block mixed content.
- Free hosting tiers may sleep or be discontinued; the first request after a pause can take several seconds.

## 9. Security reminder
Public tokens (`pk.`) are visible in frontend code by design, so **restrict them by URL**. Secret tokens (`sk.`) must never be in the frontend or in Git. If one is committed by mistake, revoke it and create a new one: it stays in the Git history.

## How to report a problem
Include: (1) expected vs actual behaviour, (2) minimal steps to reproduce, (3) browser, OS and Node version, (4) console errors and the failing request (status and URL, **without your token**), (5) a screenshot or recording.

## 10. Refreshing `/about` on Netlify shows "Page not found"
The app uses client-side routing. Netlify needs the rule in `public/_redirects` (`/*  /index.html  200`) so every path serves the app.
