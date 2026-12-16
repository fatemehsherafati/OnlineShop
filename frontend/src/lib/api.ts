// Keep frontend and API on the same hostname so the browser sends Django session/CSRF cookies.
export const API_BASE = `http://${window.location.hostname}:8000`;
