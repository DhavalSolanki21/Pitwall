/** API client for pitwall.sql v2.0 */

async function request(url, options = {}) {
  const res = await fetch(url, options);
  const ctype = res.headers.get('content-type') || '';
  if (!res.ok) {
    const err = ctype.includes('application/json')
      ? await res.json().catch(() => ({ detail: res.statusText }))
      : { detail: `${res.status} ${res.statusText} (check backend /api proxy)` };
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  if (!ctype.includes('application/json')) {
    throw new Error(`Expected JSON from ${url}, received ${ctype || 'non-JSON'} — verify Render backend URL in netlify.toml.`);
  }
  return res.json();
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
