import { api } from '../api.js?v=20261228';
import { renderSpeedDeltaHero, renderTelemetryStack } from '../charts.js?v=20261227';
import { renderHeroBand, renderPaddockBanner } from '../hero.js?v=20261227';

export async function renderTelemetry(root, state, switchView) {
  const [overview, data] = await Promise.all([
    api.getOverview(state.sessionId, state.driverA, state.driverB),
    api.getTelemetry(state.sessionId, state.driverA, state.driverB, state.selectedLap),
  ]);

  const channels = data.channels || {};
  const ta = Array.isArray(channels.driver_a) ? channels.driver_a : [];
  const tb = Array.isArray(channels.driver_b) ? channels.driver_b : [];
  const delta = Array.isArray(channels.delta) ? channels.delta : [];
  const availLaps = Array.isArray(data.available_laps) ? data.available_laps : [data.lap || 40];
  const brakingMatrix = Array.isArray(data.braking_matrix) ? data.braking_matrix : [];
  const topSpdA = ta.length ? Math.round(Math.max(...ta.map((p) => p.speed_kph))) : 0;
  const topSpdB = tb.length ? Math.round(Math.max(...tb.map((p) => p.speed_kph))) : 0;
  const finalDelta = delta.length ? (delta[delta.length - 1]?.delta_s || 0) : 0;

  const metaA = data.driver_a_meta || { code: data.driver_a, team: '', chassis: '', power_unit: '', color: '#0d9488' };
  const metaB = data.driver_b_meta || { code: data.driver_b, team: '', chassis: '', power_unit: '', color: '#ea580c' };
  const colorA = metaA.color || '#0d9488';
  const colorB = metaB.color || '#ea580c';

  root.innerHTML = `
    <div class="view-animate">
      ${renderHeroBand(overview, 'Distance-aligned speed, throttle, braking, DRS and lap delta comparison.')}

      <div class="section-bar">
        <span><span class="section-bar-num">03</span> &nbsp;/&nbsp; TELEMETRY LAB</span>
        <span>${metaA.code} (${metaA.chassis || metaA.team}) VS ${metaB.code} (${metaB.chassis || metaB.team})</span>
      </div>

      <div class="grid-split-wide">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Speed &amp; time delta</h2>
              <p class="card-sub">Compare ${data.driver_a} and ${data.driver_b} on lap ${data.lap}, aligned by distance.</p>
            </div>
            <div class="legend-row">
              <span class="legend-item"><span class="legend-dot" style="background:${colorA}"></span>${data.driver_a} (${metaA.chassis || metaA.team})</span>
              <span class="legend-item"><span class="legend-dot" style="background:${colorB}"></span>${data.driver_b} (${metaB.chassis || metaB.team})</span>
            </div>
          </div>
          <div id="speed-delta-hero"></div>
          <div style="display:flex; justify-content:space-between; margin-top:8px;" class="mono">
            <span style="font-size:10px;color:var(--ink-muted)">DELTA = ${data.driver_a} TIME MINUS ${data.driver_b} TIME</span>
            <span style="font-size:10px;color:var(--ink-muted)">LAP ${data.lap} · ${(overview.circuit.length_m / 1000).toFixed(3)} KM</span>
          </div>
        </div>

        <div class="card">
          <div class="card-eyebrow">LAP COMPARISON</div>
          <h2 class="card-title" style="font-size:20px; margin-bottom:14px;">Where the lap was won</h2>

          <div class="readout-row" style="font-family:var(--font-mono);font-size:10.5px;color:var(--ink-muted);">
            <span>DRIVER</span><span style="color:${colorA}">${data.driver_a}</span><span style="color:${colorB}">${data.driver_b}</span>
          </div>
          <div class="readout-row"><span>LAP TIME</span><span class="mono">${ta[ta.length - 1]?.time_s?.toFixed?.(3) ?? '—'}s</span><span class="mono">${tb[tb.length - 1]?.time_s?.toFixed?.(3) ?? '—'}s</span></div>
          <div class="readout-row"><span>TOP SPEED</span><span class="mono">${topSpdA} km/h</span><span class="mono">${topSpdB} km/h</span></div>
          <div class="readout-row"><span>LAP DELTA</span><span class="mono">BASELINE</span><span class="mono" style="color:var(--accent-crimson)">${finalDelta >= 0 ? '+' : ''}${finalDelta.toFixed(3)}s</span></div>

          <p style="font-size:12.5px; color:var(--ink-secondary); margin:14px 0;">
            Braking stability into slow apexes and early throttle pick-up on exit account for the decisive margin.
          </p>
          <button class="btn-ghost" id="btn-see-stints">See tyre stints ↗</button>
        </div>
      </div>

      <div class="grid-split-wide">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Six-channel synchronized trace</h2>
              <p class="card-sub">Move cursor horizontally to inspect Speed, Throttle, Brake, Gear, DRS &amp; Time Delta</p>
            </div>
            <label class="pill-select">
              <select id="telem-lap-select">
                ${availLaps.map((l) => `<option value="${l}" ${l === data.lap ? 'selected' : ''}>Lap ${l}</option>`).join('')}
              </select>
            </label>
          </div>
          <div id="telem-stack-host"></div>
        </div>

        <div class="card">
          <div class="card-eyebrow">SYNCHRONIZED READOUT</div>
          <div class="mono" style="font-size:26px; font-weight:700; color:var(--accent-crimson); margin-bottom:10px;" id="snap-dist">— m</div>

          <div class="readout-row" style="font-family:var(--font-mono);font-size:10.5px;color:var(--ink-muted);">
            <span>CHANNEL</span><span>${data.driver_a}</span><span>${data.driver_b}</span>
          </div>
          <div class="readout-row"><span>Speed</span><span class="mono" style="color:${colorA}" id="snap-spd-a">—</span><span class="mono" style="color:${colorB}" id="snap-spd-b">—</span></div>
          <div class="readout-row"><span>Throttle</span><span class="mono" style="color:${colorA}" id="snap-thr-a">—</span><span class="mono" style="color:${colorB}" id="snap-thr-b">—</span></div>
          <div class="readout-row"><span>Brake</span><span class="mono" style="color:${colorA}" id="snap-brk-a">—</span><span class="mono" style="color:${colorB}" id="snap-brk-b">—</span></div>
          <div class="readout-row"><span>Gear</span><span class="mono" style="color:${colorA}" id="snap-gear-a">—</span><span class="mono" style="color:${colorB}" id="snap-gear-b">—</span></div>
          <div class="readout-row"><span>DRS</span><span class="mono" style="color:${colorA}" id="snap-drs-a">—</span><span class="mono" style="color:${colorB}" id="snap-drs-b">—</span></div>
          <div class="readout-row"><span>Cumulative Δt</span><span class="mono" style="color:var(--accent-crimson)" id="snap-delta">—</span><span class="mono">REF</span></div>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="card-head">
          <div>
            <h2 class="card-title">Corner-entry braking consistency</h2>
            <p class="card-sub">Brake onset before apex (m) / minimum corner speed (km/h) · Darker teal = earlier onset</p>
          </div>
        </div>
        <div class="matrix-grid">
          <div class="matrix-row mono" style="font-size:10.5px;color:var(--ink-muted);">
            <div>DRIVER / LAP</div>
            ${(brakingMatrix[0]?.cells || []).map((c) => `<div style="text-align:center">${c.corner}</div>`).join('')}
          </div>
          ${brakingMatrix.map((row) => `
            <div class="matrix-row">
              <div class="mono" style="font-size:12px;">
                <span style="font-weight:700; color:${row.driver === data.driver_a ? 'var(--driver-a)' : 'var(--driver-b)'}">${row.driver}</span>
                <span style="color:var(--ink-muted)"> · ${row.lap}</span>
              </div>
              ${(row.cells || []).map((c) => {
                const alpha = Math.min(0.28, Math.max(0.08, c.onset_m / 360));
                return `<div class="matrix-cell" style="background:rgba(13, 148, 136, ${alpha.toFixed(2)})">${c.onset_m} m / ${c.min_speed_kph}</div>`;
              }).join('')}
            </div>
          `).join('')}
        </div>
      </div>

      ${renderPaddockBanner('03', "The straights don't tell the whole story.", 'Back to race overview', 'overview')}
    </div>
  `;

  renderSpeedDeltaHero(document.getElementById('speed-delta-hero'), data.channels, data.driver_a, data.driver_b, colorA, colorB);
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
    },
    colorA,
    colorB
  );

  document.getElementById('telem-lap-select').addEventListener('change', (e) => {
    state.selectedLap = Number(e.target.value);
    renderTelemetry(root, state, switchView);
  });
  document.getElementById('btn-see-stints').addEventListener('click', () => switchView('strategy'));
  root.querySelector('[data-banner-nav]')?.addEventListener('click', (e) => switchView(e.currentTarget.dataset.bannerNav));
}
