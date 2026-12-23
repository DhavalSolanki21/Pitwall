import { api } from '../api.js';
import { renderGapTraceChart } from '../charts.js';
import { renderCircuitSvg } from '../trackMap.js';

export async function renderOverview(root, state, switchView) {
  const data = await api.getOverview(state.sessionId, state.driverA, state.driverB);
  const { kpis, circuit, gap_traces, classification, race_control, micro_sectors, rain_phase, total_laps } = data;

  const traceDrivers = Object.keys(gap_traces);
  const colorMap = { [state.driverA]: '#00d4b8', [state.driverB]: '#ff8a1f' };

  root.innerHTML = `
    <div class="view-animate">
      <div class="view-header">
        <div>
          <div class="view-eyebrow">01 &nbsp;/&nbsp; ${circuit.short_name} CIRCUIT</div>
          <h1 class="view-title">Race overview</h1>
          <p class="view-subtitle">Race replay, competitive gaps and pit activity at a glance.</p>
        </div>
        <div class="replay-pill"><span class="status-dot"></span> DUCKDB REPLAY</div>
      </div>

      <div class="grid-4">
        <div class="card">
          <div class="kpi-label">RACE LEADER</div>
          <div class="kpi-value" style="color:var(--driver-a)">${kpis.leader_code}</div>
          <div class="kpi-meta">${kpis.leader_name} · ${kpis.leader_team}</div>
        </div>
        <div class="card">
          <div class="kpi-label">FASTEST LAP</div>
          <div class="kpi-value" style="color:#c084fc">${kpis.fastest_lap_formatted}</div>
          <div class="kpi-meta">${kpis.fastest_lap_driver} · Lap ${kpis.fastest_lap_num}</div>
        </div>
        <div class="card">
          <div class="kpi-label">LAPS COMPLETE</div>
          <div class="kpi-value" style="color:var(--accent-volt)">${kpis.laps_complete}</div>
          <div class="kpi-meta">Chequered flag</div>
        </div>
        <div class="card">
          <div class="kpi-label">TRACK TEMP</div>
          <div class="kpi-value">${kpis.track_temp_c.toFixed(1)} °C</div>
          <div class="kpi-meta">${circuit.length_m.toLocaleString()} m circuit</div>
        </div>
      </div>

      <div class="grid-split-wide">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Race gap trace</h2>
              <p class="card-sub">Seconds behind the leader at matched lap crossings</p>
            </div>
            <div class="legend-row">
              ${traceDrivers.map((d) => `<span class="legend-item"><span class="legend-dot" style="background:${colorMap[d] || '#5e9eff'}"></span>${d}</span>`).join('')}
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
                  <td class="mono" style="color:var(--text-muted)">0${row.pos}</td>
                  <td class="mono" style="font-weight:600; color:${row.color}">${row.driver}</td>
                  <td>${row.team}</td>
                  <td class="mono">${row.gap}</td>
                  <td class="mono" style="color:var(--text-secondary)">${row.status}</td>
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
          <div class="rc-list">
            ${race_control.map((ev) => `
              <div class="rc-item">
                <div class="rc-lap">LAP ${ev.lap}</div>
                <div>
                  <div class="rc-title">${ev.title}</div>
                  <div class="rc-desc">${ev.description}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  renderGapTraceChart(document.getElementById('overview-gap-chart'), gap_traces, total_laps, rain_phase);
  renderCircuitSvg(document.getElementById('overview-track-map'), {
    points: circuit.points,
    microSectors: micro_sectors,
    driverA: state.driverA,
    driverB: state.driverB,
    circuitShort: circuit.short_name,
    height: 225,
  });

  document.getElementById('btn-view-map').addEventListener('click', () => switchView('trackmap'));
}
