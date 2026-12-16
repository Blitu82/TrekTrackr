import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';
import { useToast, Box, Text, useColorModeValue } from '@chakra-ui/react';
import { createItinerary } from '../api';

// Based on https://medium.com/@gisjohnecs/part-1-web-mapping-with-mapbox-gl-react-js-7d11b50d86ec

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_KEY;

const INITIAL_CENTER = [-9.1426, 38.7369]; // [longitude, latitude] (Lisbon)
const INITIAL_ZOOM = 11;
const STYLES = {
  light: 'mapbox://styles/mapbox/streets-v12',
  dark: 'mapbox://styles/mapbox/dark-v11',
};
// The Directions API accepts at most 25 coordinates per request.
const MAX_DIRECTIONS_WAYPOINTS = 25;
const EMPTY_COLLECTION = { type: 'FeatureCollection', features: [] };

// Builds the popup with DOM nodes and textContent, so place names or addresses
// coming from the API can never inject HTML into the page.
function buildPopupContent({ name, address }) {
  const wrapper = document.createElement('div');
  wrapper.style.color = 'black';
  [
    ['Name:', name],
    ['Address:', address],
  ].forEach(([label, value]) => {
    const title = document.createElement('strong');
    title.textContent = label;
    const text = document.createElement('p');
    text.textContent = value ?? 'n/a';
    wrapper.append(title, text);
  });
  return wrapper;
}

function Map({ geoJson, getGeoJson, getActivity }) {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [route, setRoute] = useState(EMPTY_COLLECTION);
  const toast = useToast();

  // Light / dark map style follows the Chakra UI colour mode.
  const colorMode = useColorModeValue('light', 'dark');
  const mapStyle = STYLES[colorMode];
  const appliedStyle = useRef(mapStyle);

  // Latest data and callbacks, readable from map event handlers that are created only once.
  const latest = useRef({});
  latest.current = { geoJson, route };

  // Save a new location (backend or browser storage, see src/api.js).
  async function postLocation(location) {
    try {
      await createItinerary(location);
      toast({ title: 'Location added', status: 'success', duration: 3000, isClosable: true });
      getGeoJson();
      getActivity();
    } catch (error) {
      console.error('There was a problem adding the location:', error);
      toast({
        title: 'Could not add the location',
        description: 'Please try again in a moment.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  }
  latest.current.onSearchResult = result => {
    postLocation({
      name: result.text,
      // Not every result has an address (cities, regions...): fall back to the full place name.
      address: result.properties?.address ?? result.place_name,
      latitude: result.geometry.coordinates[1],
      longitude: result.geometry.coordinates[0],
    });
  };

  // EFFECT 1: create the map ONCE. Every `new mapboxgl.Map()` counts as a map load,
  // so the map must not be re-created when data or style changes.
  useEffect(() => {
    if (!mapboxgl.accessToken) return undefined; // the message below explains what to do
    const m = new mapboxgl.Map({
      container: mapContainer.current,
      style: appliedStyle.current,
      center: INITIAL_CENTER,
      zoom: INITIAL_ZOOM,
    });
    map.current = m;

    m.addControl(
      new MapboxGeocoder({
        accessToken: mapboxgl.accessToken,
        mapboxgl,
        placeholder: '    Search Bar',
      }).on('result', ({ result }) => latest.current.onSearchResult(result)),
      'top-left'
    );
    m.addControl(new mapboxgl.NavigationControl(), 'top-right');

    // Sources and layers are (re)added every time a style finishes loading,
    // because changing the style (light/dark) removes them.
    m.on('style.load', () => {
      m.resize();
      m.addSource('itineraries', {
        type: 'geojson',
        data: latest.current.geoJson ?? EMPTY_COLLECTION,
      });
      m.addSource('route', {
        type: 'geojson',
        data: latest.current.route ?? EMPTY_COLLECTION,
      });

      // 3D buildings (https://docs.mapbox.com/mapbox-gl-js/example/3d-buildings/),
      // inserted below the first label layer so street names stay readable.
      if (m.getSource('composite')) {
        const labelLayerId = m
          .getStyle()
          .layers.find(layer => layer.type === 'symbol' && layer.layout?.['text-field'])?.id;
        m.addLayer(
          {
            id: 'add-3d-buildings',
            source: 'composite',
            'source-layer': 'building',
            filter: ['==', 'extrude', 'true'],
            type: 'fill-extrusion',
            minzoom: 15,
            paint: {
              'fill-extrusion-color': '#aaa',
              'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 15, 0, 15.05, ['get', 'height']],
              'fill-extrusion-base': ['interpolate', ['linear'], ['zoom'], 15, 0, 15.05, ['get', 'min_height']],
              'fill-extrusion-opacity': 0.6,
            },
          },
          labelLayerId
        );
      }

      m.addLayer({
        id: 'route-layer',
        type: 'line',
        source: 'route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': 'blue', 'line-width': 4, 'line-opacity': 0.75 },
      });
      m.addLayer({
        id: 'itineraries-layer',
        type: 'circle',
        source: 'itineraries',
        paint: {
          'circle-radius': 8,
          'circle-stroke-width': 2,
          'circle-color': 'red',
          'circle-stroke-color': 'white',
        },
      });
    });

    // Popup on hover. Layer-specific listeners can be registered before the layer exists.
    const popup = new mapboxgl.Popup({ closeButton: false, closeOnClick: false });
    m.on('mouseenter', 'itineraries-layer', e => {
      m.getCanvas().style.cursor = 'pointer';
      const coordinates = e.features[0].geometry.coordinates.slice();
      // If the map is zoomed out so that several copies of the world are visible,
      // make the popup appear over the copy being pointed at.
      while (Math.abs(e.lngLat.lng - coordinates[0]) > 180) {
        coordinates[0] += e.lngLat.lng > coordinates[0] ? 360 : -360;
      }
      popup
        .setLngLat(coordinates)
        .setDOMContent(buildPopupContent(e.features[0].properties))
        .addTo(m);
    });
    m.on('mouseleave', 'itineraries-layer', () => {
      m.getCanvas().style.cursor = '';
      popup.remove();
    });

    return () => {
      popup.remove();
      m.remove();
      map.current = null;
    };
  }, []);

  // EFFECT 2: light/dark switch. setStyle triggers 'style.load', which re-adds the layers.
  useEffect(() => {
    if (map.current && appliedStyle.current !== mapStyle) {
      appliedStyle.current = mapStyle;
      map.current.setStyle(mapStyle);
    }
  }, [mapStyle]);

  // EFFECT 3: push new locations to the map without re-creating it.
  useEffect(() => {
    map.current?.getSource('itineraries')?.setData(geoJson ?? EMPTY_COLLECTION);
  }, [geoJson]);

  // EFFECT 4: push a new route to the map.
  useEffect(() => {
    map.current?.getSource('route')?.setData(route);
  }, [route]);

  // EFFECT 5: ask the Directions API for a walking route through all the locations.
  useEffect(() => {
    const features = geoJson?.features ?? [];
    if (features.length < 2) {
      setRoute(EMPTY_COLLECTION);
      return undefined;
    }
    if (features.length > MAX_DIRECTIONS_WAYPOINTS) {
      if (!toast.isActive('too-many-stops')) {
        toast({
          id: 'too-many-stops',
          title: `Routes support up to ${MAX_DIRECTIONS_WAYPOINTS} stops`,
          status: 'warning',
          duration: 5000,
          isClosable: true,
        });
      }
      setRoute(EMPTY_COLLECTION);
      return undefined;
    }

    // Cancel the request if the locations change again before it finishes,
    // so an old response can never overwrite a newer one.
    const controller = new AbortController();
    const waypoints = features.map(f => f.geometry.coordinates.join(',')).join(';');
    const params = new URLSearchParams({
      alternatives: 'false',
      geometries: 'geojson',
      language: 'en',
      overview: 'full',
      steps: 'true',
      access_token: mapboxgl.accessToken,
    });

    fetch(`https://api.mapbox.com/directions/v5/mapbox/walking/${waypoints}?${params}`, {
      signal: controller.signal,
    })
      .then(response => {
        if (!response.ok) throw new Error(`Error fetching route. Status: ${response.status}`);
        return response.json();
      })
      .then(data => {
        if (!data.routes?.length) throw new Error(`No route found (${data.code})`);
        setRoute({
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature', // GeoJSON types are case-sensitive
              properties: {},
              geometry: { type: 'LineString', coordinates: data.routes[0].geometry.coordinates },
            },
          ],
        });
      })
      .catch(error => {
        if (error.name !== 'AbortError') {
          console.error('There was a problem fetching the route', error);
          setRoute(EMPTY_COLLECTION);
          if (!toast.isActive('route-error')) {
            toast({
              id: 'route-error',
              title: 'No walking route found',
              description:
                'Some stops may be too far apart or not reachable on foot. Try deleting the one that is far away.',
              status: 'warning',
              duration: 6000,
              isClosable: true,
            });
          }
        }
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geoJson]);

  if (!mapboxgl.accessToken) {
    return (
      <Box p={6} w="100%">
        <Text fontWeight="bold">Mapbox access token not found.</Text>
        <Text>
          Add <code>VITE_MAPBOX_KEY=pk....</code> to your <code>.env</code> file (or to the
          Netlify environment variables) and restart the app. See docs/TROUBLESHOOTING.md.
        </Text>
      </Box>
    );
  }

  return <Box ref={mapContainer} w="100%" h="100%" />;
}

export default Map;
