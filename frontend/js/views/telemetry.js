import { api } from '../api.js';
import { renderTelemetryStack } from '../charts.js';

export async function renderTelemetry(root, state) {
  const data = await api.getTelemetry(state.sessionId, state.driverA, state.driverB, state.selectedLap);
  const sess = state.sessions.find((s) => s.session_id === state.sessionId);
  const circuitShort = sess?.circuit_short || 'CIRCUIT';

  root.innerHTML = `
    <div class="view-animate">
      <div class="view-header">
        <div>
          <div class="view-eyebrow">02 &nbsp;/&nbsp; ${circuitShort}</div>
          <h1 class="view-title">Head-to-head telemetry</h1>
          <p class="view-subtitle">Compare two drivers on a shared distance axis.</p>
        </div>
        <div class="replay-pill"><span class="status-dot"></span> DUCKDB REPLAY</div>
      </div>

      <div class="grid-split-wide">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Distance-aligned lap comparison</h2>
              <p class="card-sub">Six channels on a shared distance axis · Race lap ${data.lap}</p>
            </div>
            <div class="legend-row">
              <span class="legend-item"><span class="legend-dot" style="background:var(--driver-a)"></span>${data.driver_a}</span>
              <span class="legend-item"><span class="legend-dot" style="background:var(--driver-b)"></span>${data.driver_b}</span>
            </div>
          </div>
          <div id="telem-stack-host"></div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Cursor snapshot</h2>
              <p class="card-sub">Synchronized readout · Lap ${data.lap}</p>
            </div>
            <label class="pill-select" style="padding:4px 10px;">
              <select id="telem-lap-select">
                ${data.available_laps.map((l) => `<option value="${l}" ${l === data.lap ? 'selected' : ''}>Lap ${l}</option>`).join('')}
              </select>
            </label>
          </div>

          <div class="cursor-dist" id="snap-dist">— m</div>

          <div class="readout-row" style="font-family:var(--font-mono);font-size:10.5px;color:var(--text-muted);margin-top:8px;">
            <span>CHANNEL</span><span>${data.driver_a}</span><span>${data.driver_b}</span>
          </div>
          <div class="readout-row"><span>Speed</span><span class="mono" style="color:var(--driver-a)" id="snap-spd-a">—</span><span class="mono" style="color:var(--driver-b)" id="snap-spd-b">—</span></div>
          <div class="readout-row"><span>Throttle</span><span class="mono" style="color:var(--driver-a)" id="snap-thr-a">—</span><span class="mono" style="color:var(--driver-b)" id="snap-thr-b">—</span></div>
          <div class="readout-row"><span>Brake</span><span class="mono" style="color:var(--driver-a)" id="snap-brk-a">—</span><span class="mono" style="color:var(--driver-b)" id="snap-brk-b">—</span></div>
          <div class="readout-row"><span>Gear</span><span class="mono" style="color:var(--driver-a)" id="snap-gear-a">—</span><span class="mono" style="color:var(--driver-b)" id="snap-gear-b">—</span></div>
          <div class="readout-row"><span>DRS</span><span class="mono" style="color:var(--driver-a)" id="snap-drs-a">—</span><span class="mono" style="color:var(--driver-b)" id="snap-drs-b">—</span></div>
          <div class="readout-row"><span>Cumulative Δt</span><span class="mono" style="color:var(--driver-a)" id="snap-delta">—</span><span class="mono" style="color:var(--driver-b)">REF</span></div>

          <div class="data-note">
            <div class="data-note-label">DATA NOTE</div>
            Move the cursor horizontally across the telemetry stack to inspect exact corner-entry braking and DRS activation points.
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Corner-entry braking consistency</h2>
            <p class="card-sub">Each cell: brake onset before apex / minimum corner speed · Darker teal = earlier onset</p>
          </div>
        </div>
        <div class="matrix-grid">
          <div class="matrix-row mono" style="font-size:10.5px;color:var(--text-muted);">
            <div>DRIVER / LAP</div>
            ${(data.braking_matrix[0]?.cells || []).map((c) => `<div style="text-align:center">${c.corner}</div>`).join('')}
          </div>
          ${data.braking_matrix.map((row) => `
            <div class="matrix-row">
              <div class="mono" style="font-size:12px;">
                <span style="color:${row.driver === data.driver_a ? 'var(--driver-a)' : 'var(--driver-b)'}">${row.driver}</span>
                <span style="color:var(--text-muted)"> · ${row.lap}</span>
              </div>
              ${row.cells.map((c) => {
                const alpha = Math.min(0.42, Math.max(0.14, c.onset_m / 260));
                return `<div class="matrix-cell" style="background:rgba(0, 212, 184, ${alpha.toFixed(2)})">${c.onset_m} m / ${c.min_speed_kph}</div>`;
              }).join('')}
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  renderTelemetryStack(
    document.getElementById('telem-stack-host'),
    data.channels,
    data.driver_a,
    data.driver_b,
    (pa, pb, pd) => {
      document.getElementById('snap-dist').textContent = `${Math.round(pa.distance_m).toLocaleString()} m`;
      document.getElementById('snap-spd-a').textContent = `${Math.round(pa.speed_kph)} km/h`;
      document.getElementById('snap-spd-b').textContent = `${Math.round(pb.speed_kph)} km/h`;
      document.getElementById('snap-thr-a').textContent = `${Math.round(pa.throttle_pct)} %`;
      document.getElementById('snap-thr-b').textContent = `${Math.round(pb.throttle_pct)} %`;
      document.getElementById('snap-brk-a').textContent = pa.brake_on ? 'ON' : 'OFF';
      document.getElementById('snap-brk-b').textContent = pb.brake_on ? 'ON' : 'OFF';
      document.getElementById('snap-gear-a').textContent = `${pa.gear}`;
      document.getElementById('snap-gear-b').textContent = `${pb.gear}`;
      document.getElementById('snap-drs-a').textContent = pa.drs_open ? 'OPEN' : 'CLOSED';
      document.getElementById('snap-drs-b').textContent = pb.drs_open ? 'OPEN' : 'CLOSED';
      const sign = pd.delta_s > 0 ? '+' : '';
      document.getElementById('snap-delta').textContent = `${sign}${pd.delta_s.toFixed(3)} s`;
    }
  );

  document.getElementById('telem-lap-select').addEventListener('change', (e) => {
    state.selectedLap = Number(e.target.value);
    renderTelemetry(root, state);
  });
}
