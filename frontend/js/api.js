/** API client for pitwall.sql v3.0 (with direct Render fallback on Netlify cold-starts) */

const RENDER_BASE = 'https://pitwall-ckzz.onrender.com';

async function fetchJson(url, options = {}) {
  const res = await fetch(url, options);
  const ctype = res.headers.get('content-type') || '';
  if (!res.ok) {
    const err = ctype.includes('application/json')
      ? await res.json().catch(() => ({ detail: res.statusText }))
      : { detail: `${res.status} ${res.statusText}` };
    const error = new Error(err.detail || `HTTP ${res.status}`);
    error.status = res.status;
    throw error;
  }
  if (!ctype.includes('application/json')) {
    throw new Error(`Expected JSON from ${url}, received ${ctype || 'non-JSON'}`);
  }
  return res.json();
}

async function request(path, options = {}) {
  try {
    return await fetchJson(path, options);
  } catch (err) {
    const host = window.location.hostname;
    const isLocal = host === 'localhost' || host === '127.0.0.1';
    const isRender = host.endsWith('onrender.com');
    // If Netlify edge proxy returned 502/504/404 during Render cold-start, call Render directly
    if (!isLocal && !isRender && (!err.status || err.status >= 500 || err.status === 404)) {
      return fetchJson(`${RENDER_BASE}${path}`, options);
    }
    throw err;
  }
}

export const api = {
  getSessions: () => request('/api/sessions'),
  getOverview: (sessionId, driverA, driverB) =>
    request(`/api/overview?session_id=${encodeURIComponent(sessionId)}&driver_a=${encodeURIComponent(driverA)}&driver_b=${encodeURIComponent(driverB)}`),
  getRaceControl: (sessionId) =>
    request(`/api/race-control?session_id=${encodeURIComponent(sessionId)}`),
  getTelemetry: (sessionId, driverA, driverB, lap) => {
    const lapParam = lap ? `&lap=${lap}` : '';
    return request(`/api/telemetry?session_id=${encodeURIComponent(sessionId)}&driver_a=${encodeURIComponent(driverA)}&driver_b=${encodeURIComponent(driverB)}${lapParam}`);
  },
  getStrategy: (sessionId, driverA) =>
    request(`/api/strategy?session_id=${encodeURIComponent(sessionId)}&driver_a=${encodeURIComponent(driverA)}`),
  simulatePitStop: (payload) =>
    request('/api/strategy/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getTrackMap: (sessionId, driverA, driverB) =>
    request(`/api/track-map?session_id=${encodeURIComponent(sessionId)}&driver_a=${encodeURIComponent(driverA)}&driver_b=${encodeURIComponent(driverB)}`),
  getSqlLibrary: () => request('/api/sql/library'),
  runSql: (sessionId, sql) =>
    request('/api/sql/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId, sql }),
    }),
  exportCsvUrl: (sessionId) => `/api/export?session_id=${encodeURIComponent(sessionId)}&format=csv`,
};
