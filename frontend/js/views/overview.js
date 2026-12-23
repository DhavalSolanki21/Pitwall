import { api } from '../api.js';
import { renderGapTraceChart, renderPositionsBumpChart } from '../charts.js';
import { renderCircuitSvg } from '../trackMap.js';
import { renderHeroBand, renderPaddockBanner } from '../hero.js';

export async function renderOverview(root, state, switchView) {
  const data = await api.getOverview(state.sessionId, state.driverA, state.driverB);
  const { circuit, gap_traces, positions_trace, classification, race_control, micro_sectors, rain_phase, total_laps } = data;

  const traceDrivers = Object.keys(gap_traces);
  const colorMap = { [state.driverA]: '#0d9488', [state.driverB]: '#ea580c' };

  root.innerHTML = `
    <div class="view-animate">
      ${renderHeroBand(data, 'Race position, tyre calls and lap telemetry from the pit wall.')}

      <div class="section-bar">
        <span><span class="section-bar-num">01</span> &nbsp;/&nbsp; RACE POSITIONS &amp; GAP TRACE</span>
        <span>${circuit.short_name} &nbsp;/&nbsp; GP REPLAY</span>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="card-head">
          <div>
            <h2 class="card-title">Race positions &amp; pit-stop transitions</h2>
            <p class="card-sub">Full-field lap-by-lap position trace with compound badges on pit-in laps</p>
          </div>
          <div class="legend-row">
            <span class="legend-item"><span class="legend-dot" style="background:#ef4444"></span>Soft</span>
            <span class="legend-item"><span class="legend-dot" style="background:#eab308"></span>Medium</span>
            <span class="legend-item"><span class="legend-dot" style="background:#d2cdc0"></span>Hard</span>
            <span class="legend-item"><span class="legend-dot" style="background:#22c55e"></span>Inter</span>
          </div>
        </div>
        <div id="overview-positions-chart"></div>
      </div>

      <div class="grid-split-wide">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Race gap trace</h2>
              <p class="card-sub">Seconds behind the leader at matched lap crossings</p>
            </div>
            <div class="legend-row">
              ${traceDrivers.map((d) => `<span class="legend-item"><span class="legend-dot" style="background:${colorMap[d] || '#2563eb'}"></span>${d}</span>`).join('')}
            </div>
          </div>
          <div id="overview-gap-chart"></div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Track dominance</h2>
              <p class="card-sub">Micro-sector winners</p>
            </div>
            <button class="btn-ghost" id="btn-view-map">View map ↗</button>
          </div>
          <div id="overview-track-map"></div>
          <div class="legend-row" style="margin-top:12px;">
            <span class="legend-item"><span class="legend-dot" style="background:var(--driver-a)"></span>${state.driverA}</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--driver-b)"></span>${state.driverB}</span>
          </div>
        </div>
      </div>

      <div class="grid-split-equal">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Race classification</h2>
              <p class="card-sub">Top five finishers · ${data.season} ${data.grand_prix}</p>
            </div>
          </div>
          <table class="data-table">
            <thead>
              <tr><th>POS</th><th>DRIVER</th><th>TEAM</th><th>GAP</th><th>STATUS</th></tr>
            </thead>
            <tbody>
              ${classification.map((row) => `
                <tr>
                  <td class="mono" style="color:var(--ink-muted)">0${row.pos}</td>
                  <td class="mono" style="font-weight:700; color:${row.color}">${row.driver}</td>
                  <td>${row.team}</td>
                  <td class="mono">${row.gap}</td>
                  <td class="mono" style="color:var(--ink-secondary)">${row.status}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Race control</h2>
              <p class="card-sub">Selected events from the replay</p>
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:14px;">
            ${race_control.map((ev) => `
              <div style="display:grid; grid-template-columns:64px 1fr; gap:12px; align-items:start;">
                <div class="mono" style="font-size:11px; font-weight:700; color:var(--accent-crimson);">LAP ${ev.lap}</div>
                <div>
                  <div style="font-size:12px; font-weight:700; letter-spacing:0.03em;">${ev.title}</div>
                  <div style="font-size:12.5px; color:var(--ink-secondary);">${ev.description}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      ${renderPaddockBanner('01', 'Undercut windows and traffic decide positions long before the chequered flag.', 'Inspect tyre strategy', 'strategy')}
    </div>
  `;

  renderPositionsBumpChart(document.getElementById('overview-positions-chart'), positions_trace, total_laps);
  renderGapTraceChart(document.getElementById('overview-gap-chart'), gap_traces, total_laps, rain_phase);
  renderCircuitSvg(document.getElementById('overview-track-map'), {
    points: circuit.points,
    microSectors: micro_sectors,
    driverA: state.driverA,
    driverB: state.driverB,
    circuitShort: circuit.short_name,
    height: 220,
  });

  document.getElementById('btn-view-map').addEventListener('click', () => switchView('trackmap'));
  root.querySelector('[data-banner-nav]')?.addEventListener('click', (e) => switchView(e.currentTarget.dataset.bannerNav));
}
