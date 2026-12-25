import { api } from '../api.js?v=20261227';
import { renderGapTraceChart, renderPositionsBumpChart } from '../charts.js?v=20261227';
import { renderCircuitSvg } from '../trackMap.js?v=20261227';
import { renderCarsSpecCard, renderHeroBand, renderPaddockBanner } from '../hero.js?v=20261227';

export async function renderOverview(root, state, switchView) {
  const data = await api.getOverview(state.sessionId, state.driverA, state.driverB);
  const circuit = data.circuit || { short_name: 'CIRCUIT', name: '', country: '', length_m: 5000, corners_count: 10, image_url: '', points: [] };
  const total_laps = data.total_laps || 50;
  const rain_phase = data.rain_phase || null;
  const classification = Array.isArray(data.classification) ? data.classification : [];
  const positions_trace = Array.isArray(data.positions_trace) ? data.positions_trace : [];
  const rawGap = data.gap_traces;
  const gap_traces = Array.isArray(rawGap)
    ? rawGap
    : Object.entries(rawGap || {}).map(([drv, pts], idx) => ({
        driver: drv,
        team: '',
        color: ['#0d9488', '#ea580c', '#2563eb'][idx % 3],
        line_style: 'solid',
        points: Array.isArray(pts) ? pts : [],
      }));
  const race_control_preview = Array.isArray(data.race_control_preview)
    ? data.race_control_preview
    : (Array.isArray(data.race_control) ? data.race_control.slice(0, 4) : []);
  const race_control_total = data.race_control_total ?? race_control_preview.length;
  const micro_sectors = Array.isArray(data.micro_sectors) ? data.micro_sectors : [];

  const drvAObj = classification.find((d) => d.driver === state.driverA);
  const drvBObj = classification.find((d) => d.driver === state.driverB);
  const colorA = drvAObj?.color || '#0d9488';
  const colorB = drvBObj?.color || '#ea580c';

  root.innerHTML = `
    <div class="view-animate">
      ${renderHeroBand(data, 'Race position, tyre calls and lap telemetry from the pit wall.')}

      <div class="section-bar">
        <span><span class="section-bar-num">01</span> &nbsp;/&nbsp; FULL-FIELD RACE POSITIONS &amp; GAP TRACE</span>
        <span>${circuit.short_name} &nbsp;/&nbsp; 20 CLASSIFIED DRIVERS</span>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="card-head">
          <div>
            <h2 class="card-title">Race positions &amp; pit-stop transitions (All 20 Drivers)</h2>
            <p class="card-sub">Scroll horizontally/vertically or hover any driver on the right to isolate their lap-by-lap race</p>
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
              <p class="card-sub">Seconds behind leader · Official team colors (dashed = teammate)</p>
            </div>
          </div>
          <div id="overview-gap-chart"></div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Track dominance</h2>
              <p class="card-sub">25 micro-sector winners (${state.driverA} vs ${state.driverB})</p>
            </div>
            <button class="btn-ghost" id="btn-view-map">View map ↗</button>
          </div>
          <div id="overview-track-map"></div>
          <div class="legend-row" style="margin-top:12px;">
            <span class="legend-item"><span class="legend-dot" style="background:${colorA}"></span>${state.driverA}</span>
            <span class="legend-item"><span class="legend-dot" style="background:${colorA === colorB ? '#141517' : colorB}"></span>${state.driverB}</span>
          </div>
        </div>
      </div>

      <div class="grid-split-equal">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Race classification</h2>
              <p class="card-sub">All 20 finishers · ${data.season} ${data.grand_prix}</p>
            </div>
          </div>
          <div class="scroll-table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>POS</th><th>DRIVER</th><th>TEAM</th><th>CHASSIS</th><th>STINTS</th><th>BEST LAP</th><th>GAP</th><th>STATUS</th></tr>
              </thead>
              <tbody>
                ${classification.map((row) => `
                  <tr>
                    <td class="mono" style="color:var(--ink-muted)">${String(row.pos).padStart(2, '0')}</td>
                    <td class="mono" style="font-weight:700;"><span style="display:inline-block;width:3px;height:12px;background:${row.color};margin-right:7px;vertical-align:middle;border-radius:2px;"></span>${row.driver}</td>
                    <td>${row.team}</td>
                    <td class="mono" style="font-size:11px;color:var(--ink-secondary)">${row.chassis || '—'}</td>
                    <td class="mono" style="font-size:11px;color:var(--ink-secondary)">${row.stints}</td>
                    <td class="mono" style="font-size:11.5px;">${row.best_lap}</td>
                    <td class="mono">${row.gap}</td>
                    <td class="mono" style="color:var(--ink-secondary)">${row.status}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Race control</h2>
              <p class="card-sub">Key highlights (${race_control_total} total FIA events)</p>
            </div>
            <button class="btn-ghost" id="btn-full-rc">Full log ↗</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:14px;">
            ${race_control_preview.map((ev) => `
              <div style="display:grid; grid-template-columns:60px 1fr; gap:10px; align-items:start; padding-bottom:10px; border-bottom:1px solid #f0ede5;">
                <div class="mono" style="font-size:11px; font-weight:700; color:var(--accent-crimson);">LAP ${ev.lap}</div>
                <div>
                  <div style="display:flex;align-items:center;gap:8px;">
                    <span style="font-size:12px; font-weight:700;">${ev.title}</span>
                    <span class="rc-badge rc-${ev.flag_type}">${ev.flag_type}</span>
                  </div>
                  <div style="font-size:12px; color:var(--ink-secondary); margin-top:2px;">${ev.description}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      ${renderCarsSpecCard(data.season, data.aero_era, data.season_cars)}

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
    colorA,
    colorB,
    circuitShort: circuit.short_name,
    height: 230,
  });

  document.getElementById('btn-view-map').addEventListener('click', () => switchView('trackmap'));
  document.getElementById('btn-full-rc').addEventListener('click', () => switchView('racecontrol'));
  root.querySelector('[data-banner-nav]')?.addEventListener('click', (e) => switchView(e.currentTarget.dataset.bannerNav));
}
