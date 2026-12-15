# Troubleshooting

Common problems when running TrekTrackr, and how to diagnose them. Start with the browser's **Console** and **Network** tabs (F12): most issues show up there.

## 1. The map area is blank or grey
| Likely cause | How to check / fix |
|---|---|
| Mapbox stylesheet not loaded | The map needs the Mapbox GL CSS (for Mapbox GL JS, `mapbox-gl.css`). Check it is imported or linked. |
| The map container has no height | Inspect the container element: if its height is 0 px, set an explicit height (e.g. `100vh` or a fixed value). |
| Invalid or missing token | Console shows an error about the access token, or the Network tab shows `401` on requests to `api.mapbox.com`. |

## 2. `401 Unauthorized` from Mapbox
The token is missing, mistyped or revoked. Check that `.env` contains `VITE_MAPBOX_TOKEN=pk....` (public tokens start with `pk.`).

## 3. `403 Forbidden` from Mapbox
The token has **URL restrictions** and your current address is not allowed (for example, it works on `localhost` but not on the Netlify site). Add the site's URL to the token's allowed URLs in your Mapbox account.

## 4. Environment variable is `undefined`
- Vite only exposes variables that start with **`VITE_`**.
- Restart `npm run dev` after editing `.env`.
- On Netlify, set the variables in *Site configuration → Environment variables* and **redeploy**. Local `.env` files are not uploaded.

## 5. Markers appear in the wrong place
Mapbox uses **[longitude, latitude]**. Passing `[latitude, longitude]` puts Lisbon (38.7, -9.1) in the wrong hemisphere or off the map. Check the order wherever coordinates are passed to the map.

## 6. The list of itineraries is empty / network errors
- Is the backend running? Open its URL in the browser (for example `http://localhost:5005/itineraries`).
- `VITE_API_URL` must point to the right address and port.
- A site served over `https` (Netlify) cannot call an `http://localhost` API, and browsers block mixed content. The backend must be deployed with `https`.
- Free hosting tiers can "sleep": the first request after a pause may take several seconds.

## 7. Security reminder
Public tokens (`pk.`) are visible in frontend code by design, so **restrict them by URL**. Secret tokens (`sk.`) must never be in the frontend or in Git. If one is committed by mistake, revoke it and create a new one.

## How to report a problem (useful template)
When opening an issue, include:
1. What you expected, and what happened instead.
2. Steps to reproduce (the smallest set possible).
3. Browser and version, operating system, Node version.
4. Console errors and the failing request (status code and URL, without your token).
5. Screenshot or screen recording.
