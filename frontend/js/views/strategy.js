import { api } from '../api.js';
import { renderDegradationChart, renderStintTimeline } from '../charts.js';
import { renderHeroBand, renderPaddockBanner } from '../hero.js';

export async function renderStrategy(root, state, switchView) {
  const [overview, data] = await Promise.all([
    api.getOverview(state.sessionId, state.driverA, state.driverB),
    api.getStrategy(state.sessionId, state.driverA),
  ]);

  const currentSim = data.simulation;
  const lapChoices = Array.from({ length: 12 }, (_, i) => Math.max(5, Math.min(data.total_laps - 3, currentSim.observed_stop_lap - 5 + i)));

  root.innerHTML = `
    <div class="view-animate">
      ${renderHeroBand(overview, 'Fuel-corrected compound wear curves and pit-stop undercut simulation.')}

      <div class="section-bar">
        <span><span class="section-bar-num">02</span> &nbsp;/&nbsp; TYRE STRATEGY &amp; DEGRADATION</span>
        <span>${overview.circuit.short_name} &nbsp;/&nbsp; PIT WALL MODEL</span>
      </div>

      <div class="grid-split-wide">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Fuel-corrected degradation</h2>
              <p class="card-sub">Fitted lap-time loss by compound · NumPy quadratic wear model</p>
            </div>
            <div class="legend-row">
              <span class="legend-item"><span class="legend-dot" style="background:var(--comp-soft)"></span>Soft</span>
              <span class="legend-item"><span class="legend-dot" style="background:var(--comp-medium)"></span>Medium</span>
              <span class="legend-item"><span class="legend-dot" style="background:#57534e"></span>Hard</span>
            </div>
          </div>
          <div id="deg-chart-host"></div>
        </div>

        <div class="card">
          <div class="card-eyebrow">STRATEGY SIMULATOR</div>
          <h2 class="card-title" style="margin-bottom:12px;">Pit-stop undercut model</h2>

          <div style="display:flex; gap:10px; justify-content:space-between; flex-wrap:wrap;">
            <label class="pill-select">
              <span>Proposed stop</span>
              <select id="sim-lap-select">
                ${lapChoices.map((l) => `<option value="${l}" ${l === currentSim.proposed_lap ? 'selected' : ''}>L${l}</option>`).join('')}
              </select>
            </label>
            <label class="pill-select">
              <select id="sim-comp-select">
                <option value="Soft" ${currentSim.proposed_compound === 'Soft' ? 'selected' : ''}>Soft</option>
                <option value="Medium" ${currentSim.proposed_compound === 'Medium' ? 'selected' : ''}>Medium</option>
                <option value="Hard" ${currentSim.proposed_compound === 'Hard' ? 'selected' : ''}>Hard</option>
              </select>
            </label>
          </div>

          <div class="sim-result-box">
            <div class="kpi-label" style="margin-bottom:2px;">PROJECTED FINISH-TIME GAIN</div>
            <div class="sim-gain" id="sim-gain-val">${currentSim.projected_gain_s > 0 ? '+' : ''}${currentSim.projected_gain_s.toFixed(3)} s</div>
            <div class="card-sub" id="sim-scenario-lbl">${currentSim.scenario_label}</div>
          </div>

          <div class="sim-kv"><span style="color:var(--ink-secondary)">Observed stop</span><span class="mono" id="sim-obs-stop">L${currentSim.observed_stop_lap}</span></div>
          <div class="sim-kv"><span style="color:var(--ink-secondary)">Pit-loss assumption</span><span class="mono" id="sim-pit-loss">${currentSim.pit_loss_s.toFixed(1)} s</span></div>
          <div class="sim-kv"><span style="color:var(--ink-secondary)">Traffic at rejoin</span><span class="mono" id="sim-traffic">${currentSim.rejoin_traffic}</span></div>

          <button class="btn-volt" id="btn-run-sim" style="width:100%; justify-content:center;">Run scenario →</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="card-head">
          <div>
            <h2 class="card-title">Race stint timeline</h2>
            <p class="card-sub">Stint lengths (laps) and pit-lap transitions across top five finishers</p>
          </div>
          <div class="legend-row">
            <span class="legend-item"><span class="legend-dot" style="background:var(--comp-soft)"></span>Soft</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--comp-medium)"></span>Medium</span>
            <span class="legend-item"><span class="legend-dot" style="background:#d2cdc0"></span>Hard</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--comp-inter)"></span>Inter</span>
          </div>
        </div>
        <div id="stint-timeline-host"></div>
      </div>

      ${renderPaddockBanner('02', 'One lap earlier on fresh rubber often beats raw straight-line speed.', 'Explore head-to-head telemetry', 'telemetry')}
    </div>
  `;

  renderDegradationChart(document.getElementById('deg-chart-host'), data.degradation);
  renderStintTimeline(document.getElementById('stint-timeline-host'), data.stint_timeline, data.total_laps, currentSim.proposed_lap);

  const runSim = async () => {
    const proposedLap = Number(document.getElementById('sim-lap-select').value);
    const proposedCompound = document.getElementById('sim-comp-select').value;
    const res = await api.simulatePitStop({
      session_id: state.sessionId,
      driver_code: state.driverA,
      proposed_lap: proposedLap,
      proposed_compound: proposedCompound,
    });
    document.getElementById('sim-gain-val').textContent = `${res.projected_gain_s > 0 ? '+' : ''}${res.projected_gain_s.toFixed(3)} s`;
    document.getElementById('sim-scenario-lbl').textContent = res.scenario_label;
    document.getElementById('sim-obs-stop').textContent = `L${res.observed_stop_lap}`;
    document.getElementById('sim-traffic').textContent = res.rejoin_traffic;
    renderStintTimeline(document.getElementById('stint-timeline-host'), data.stint_timeline, data.total_laps, proposedLap);
  };

  document.getElementById('btn-run-sim').addEventListener('click', runSim);
  document.getElementById('sim-lap-select').addEventListener('change', runSim);
  document.getElementById('sim-comp-select').addEventListener('change', runSim);
  root.querySelector('[data-banner-nav]')?.addEventListener('click', (e) => switchView(e.currentTarget.dataset.bannerNav));
}
