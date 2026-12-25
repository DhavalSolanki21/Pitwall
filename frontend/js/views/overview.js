import { api } from '../api.js';
import { renderGapTraceChart, renderPositionsBumpChart } from '../charts.js';
import { renderCircuitSvg } from '../trackMap.js';
import { renderHeroBand, renderPaddockBanner } from '../hero.js';

export async function renderOverview(root, state, switchView) {
  const data = await api.getOverview(state.sessionId, state.driverA, state.driverB);
  const { circuit, gap_traces, positions_trace, classification, race_control, micro_sectors, rain_phase, total_laps } = data;

  let gapLimit = 5;

  const drawGapChart = () => {
    const keys = Object.keys(gap_traces).slice(0, gapLimit);
    const subset = {};
    keys.forEach((k) => { subset[k] = gap_traces[k]; });
    renderGapTraceChart(document.getElementById('overview-gap-chart'), subset, total_laps, rain_phase);
    const legEl = document.getElementById('gap-legend-row');
    if (legEl) {
      legEl.innerHTML = keys.map((d) => `<span class="legend-item"><span class="legend-dot" style="background:${gap_traces[d].color}"></span>${d}</span>`).join('');
    }
  };

  root.innerHTML = `
    <div class="view-animate">
      ${renderHeroBand(data, 'Race position, tyre calls and lap telemetry from the pit wall.')}

      <div class="section-bar">
        <span><span class="section-bar-num">01</span> &nbsp;/&nbsp; RACE POSITIONS &amp; GAP TRACE</span>
        <span>${circuit.short_name} &nbsp;/&nbsp; FULL 20-DRIVER GRID</span>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="card-head">
          <div>
            <h2 class="card-title">Race positions &amp; pit-stop transitions (P1–P20)</h2>
            <p class="card-sub">Scroll horizontally/vertically · Hover any driver to isolate their race &amp; pit compound badges</p>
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
              <p class="card-sub">Seconds behind the leader · Official team colors</p>
            </div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <button class="filter-pill active" data-gap-lim="5">Top 5</button>
              <button class="filter-pill" data-gap-lim="10">Top 10</button>
            </div>
          </div>
          <div class="legend-row" id="gap-legend-row" style="margin-bottom:10px; flex-wrap:wrap;"></div>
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
              <h2 class="card-title">Race classification (All 20 finishers)</h2>
              <p class="card-sub">Scrollable full grid · ${data.season} ${data.grand_prix}</p>
            </div>
          </div>
          <div class="scroll-box" style="max-height:310px;">
            <table class="data-table">
              <thead>
                <tr><th>POS</th><th>DRIVER</th><th>TEAM</th><th>STOPS</th><th>GAP</th><th>STATUS</th></tr>
              </thead>
              <tbody>
                ${classification.map((row) => `
                  <tr>
                    <td class="mono" style="color:var(--ink-muted)">${String(row.pos).padStart(2, '0')}</td>
                    <td class="mono" style="font-weight:700; color:${row.color}">
                      <span style="display:inline-block;width:3px;height:12px;background:${row.color};margin-right:6px;vertical-align:middle;border-radius:2px;"></span>${row.driver}
                    </td>
                    <td>${row.team}</td>
                    <td class="mono">${row.pit_stops}</td>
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
              <p class="card-sub">Key highlights · ${race_control.length} total messages</p>
            </div>
            <button class="btn-ghost" id="btn-full-rc">Full log ↗</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:14px;">
            ${race_control.slice(0, 4).map((ev) => `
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
  drawGapChart();
  renderCircuitSvg(document.getElementById('overview-track-map'), {
    points: circuit.points,
    microSectors: micro_sectors,
    driverA: state.driverA,
    driverB: state.driverB,
    circuitShort: circuit.short_name,
    height: 220,
  });

  root.querySelectorAll('[data-gap-lim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      gapLimit = Number(btn.dataset.gapLim);
      root.querySelectorAll('[data-gap-lim]').forEach((b) => b.classList.toggle('active', Number(b.dataset.gapLim) === gapLimit));
      drawGapChart();
    });
  });

  document.getElementById('btn-view-map').addEventListener('click', () => switchView('trackmap'));
  document.getElementById('btn-full-rc').addEventListener('click', () => switchView('racecontrol'));
  root.querySelector('[data-banner-nav]')?.addEventListener('click', (e) => switchView(e.currentTarget.dataset.bannerNav));
}
