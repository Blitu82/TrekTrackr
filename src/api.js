// Data layer. The rest of the app only calls these functions and does not care where
// the data lives: a json-server backend (VITE_API_URL set) or the browser (demo mode).
import { API_URL, IS_DEMO_MODE } from './config';

// ---------------------------------------------------------------- remote (json-server)
async function request(path, { method = 'GET', body } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    throw new Error(`${method} ${path} failed with status ${response.status}`);
  }
  return method === 'DELETE' ? null : response.json();
}

// ---------------------------------------------------------- local (demo mode, browser)
const KEYS = { itinerary: 'trektrackr.itinerary', activity: 'trektrackr.activity' };

const SEED = {
  itinerary: [
    { id: 1, name: 'Castelo de São Jorge', address: 'R. de Santa Cruz do Castelo', latitude: 38.7139, longitude: -9.1334 },
    { id: 2, name: 'Praça do Comércio', address: 'Praça do Comércio, Lisboa', latitude: 38.7076, longitude: -9.1364 },
    { id: 3, name: 'Mosteiro dos Jerónimos', address: 'Praça do Império', latitude: 38.6979, longitude: -9.2068 },
    { id: 4, name: 'Torre de Belém', address: 'Av. Brasília', latitude: 38.6916, longitude: -9.216 },
  ],
  activity: [
    { id: 1, itineraryId: 1, title: 'historical tour' },
    { id: 2, itineraryId: 3, title: 'museum visit' },
  ],
};

function readLocal(collection) {
  try {
    const raw = window.localStorage.getItem(KEYS[collection]);
    if (raw) return JSON.parse(raw);
  } catch (error) {
    console.warn('Could not read saved data, using the example data.', error);
  }
  return SEED[collection];
}

function writeLocal(collection, items) {
  try {
    window.localStorage.setItem(KEYS[collection], JSON.stringify(items));
  } catch (error) {
    console.warn('Could not save data in this browser.', error);
  }
}

const nextId = items => items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;

function createLocal(collection, data) {
  const items = readLocal(collection);
  const created = { ...data, id: nextId(items) };
  writeLocal(collection, [...items, created]);
  return created;
}

function removeLocal(collection, id) {
  writeLocal(collection, readLocal(collection).filter(item => String(item.id) !== String(id)));
}

// ------------------------------------------------------------------------ public API
export async function listItineraries() {
  return IS_DEMO_MODE ? readLocal('itinerary') : request('/itinerary');
}

export async function createItinerary(location) {
  return IS_DEMO_MODE
    ? createLocal('itinerary', location)
    : request('/itinerary', { method: 'POST', body: location });
}

export async function removeItinerary(id) {
  if (IS_DEMO_MODE) return removeLocal('itinerary', id);
  return request(`/itinerary/${id}`, { method: 'DELETE' });
}

export async function listActivities() {
  return IS_DEMO_MODE ? readLocal('activity') : request('/activity');
}

export async function createActivity(activity) {
  return IS_DEMO_MODE
    ? createLocal('activity', activity)
    : request('/activity', { method: 'POST', body: activity });
}

export async function removeActivity(id) {
  if (IS_DEMO_MODE) return removeLocal('activity', id);
  return request(`/activity/${id}`, { method: 'DELETE' });
}
