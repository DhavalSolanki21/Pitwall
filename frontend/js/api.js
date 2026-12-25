/** API client for APEX Strategy Engine */

async function request(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  getSessions: () => request('/api/sessions'),
  getOverview: (sessionId, driverA, driverB) =>
    request(`/api/overview?session_id=${encodeURIComponent(sessionId)}&driver_a=${encodeURIComponent(driverA)}&driver_b=${encodeURIComponent(driverB)}`),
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
  getRaceControl: (sessionId) =>
    request(`/api/race-control?session_id=${encodeURIComponent(sessionId)}`),
  getSqlLibrary: () => request('/api/sql/library'),
  runSql: (sessionId, sql) =>
    request('/api/sql/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId, sql }),
    }),
  exportCsvUrl: (sessionId) => `/api/export?session_id=${encodeURIComponent(sessionId)}&format=csv`,
};
