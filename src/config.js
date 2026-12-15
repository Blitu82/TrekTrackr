// Address of a json-server backend. Leave VITE_API_URL empty to run in DEMO MODE:
// data is then stored in the browser (localStorage) and no backend is needed.
export const API_URL = import.meta.env.VITE_API_URL ?? '';
export const IS_DEMO_MODE = API_URL === '';
