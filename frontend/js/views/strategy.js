import { api } from '../api.js?v=20261227';
import { renderDegradationChart, renderSimulatorSparkline, renderStintTimeline } from '../charts.js?v=20261227';
import { renderHeroBand, renderPaddockBanner } from '../hero.js?v=20261227';

export async function renderStrategy(root, state, switchView) {
  const [overview, data] = await Promise.all([
    api.getOverview(state.sessionId, state.driverA, state.driverB),
    api.getStrategy(state.sessionId, state.driverA),
  ]);

  const rawSim = data.simulation || {};
  const currentSim = {
    projected_gain_s: rawSim.projected_gain_s ?? 0,
    verdict: rawSim.verdict || 'NEUTRAL',
    scenario_label: rawSim.scenario_label || 'Baseline comparison',
    observed_stop_lap: rawSim.observed_stop_lap || 30,
    observed_compound: rawSim.observed_compound || 'Medium',
    pit_loss_s: rawSim.pit_loss_s ?? 22.0,
    rejoin_traffic: rawSim.rejoin_traffic || 'Clear air',
    proposed_lap: rawSim.proposed_lap || 28,
    proposed_compound: rawSim.proposed_compound || 'Soft',
    breakdown: rawSim.breakdown || { fresh_tyre_gain_s: 0, deg_penalty_s: 0, traffic_penalty_s: 0 },
    lap_by_lap_delta: Array.isArray(rawSim.lap_by_lap_delta) ? rawSim.lap_by_lap_delta : [],
  };
  const lapChoices = Array.from({ length: 13 }, (_, i) => Math.max(5, Math.min((data.total_laps || 50) - 3, currentSim.observed_stop_lap - 6 + i)));

  root.innerHTML = `
    <div class="view-animate">
      ${renderHeroBand(overview, 'Track-temp-normalized tyre wear curves and explainable undercut/overcut simulator.')}

      <div class="section-bar">
        <span><span class="section-bar-num">02</span> &nbsp;/&nbsp; TYRE STRATEGY &amp; PIT SIMULATOR</span>
        <span>${overview.circuit.short_name} &nbsp;/&nbsp; TRACK TEMP ${overview.circuit.track_temp_c}°C</span>
      </div>

      <div class="grid-split-wide">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Fuel-corrected degradation</h2>
              <p class="card-sub">SciPy robust Siegel fit normalized for fuel burn &amp; ${overview.circuit.track_temp_c}°C track temp</p>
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
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <div class="card-eyebrow" style="margin:0;">STRATEGY SIMULATOR (${state.driverA})</div>
            <span class="rc-badge" id="sim-verdict-badge" style="background:#141517;color:var(--accent-volt);">${currentSim.verdict}</span>
          </div>
          <h2 class="card-title" style="margin-bottom:10px;">Pit-stop undercut / overcut model</h2>

          <div style="display:flex; gap:8px; justify-content:space-between; flex-wrap:wrap; margin-bottom:10px;">
            <label class="pill-select">
              <span>Proposed Lap</span>
              <select id="sim-lap-select">
                ${lapChoices.map((l) => `<option value="${l}" ${l === currentSim.proposed_lap ? 'selected' : ''}>L${l}</option>`).join('')}
              </select>
            </label>
            <label class="pill-select">
              <span>Compound</span>
              <select id="sim-comp-select">
                <option value="Soft" ${currentSim.proposed_compound === 'Soft' ? 'selected' : ''}>Soft</option>
                <option value="Medium" ${currentSim.proposed_compound === 'Medium' ? 'selected' : ''}>Medium</option>
                <option value="Hard" ${currentSim.proposed_compound === 'Hard' ? 'selected' : ''}>Hard</option>
              </select>
            </label>
          </div>

          <div class="sim-result-box" style="margin-top:6px;">
            <div style="display:flex; justify-content:space-between; align-items:baseline;">
              <div class="kpi-label" style="margin:0;">NET FINISH-TIME DELTA</div>
              <div class="mono" style="font-size:10.5px;color:var(--ink-secondary);" id="sim-vs-line">L${currentSim.proposed_lap} ${currentSim.proposed_compound} vs L${currentSim.observed_stop_lap} ${currentSim.observed_compound}</div>
            </div>
            <div class="sim-gain" id="sim-gain-val">${currentSim.projected_gain_s > 0 ? '+' : ''}${currentSim.projected_gain_s.toFixed(3)} s</div>
            <div class="card-sub" id="sim-scenario-lbl">${currentSim.scenario_label}</div>
          </div>

          <div id="sim-sparkline-host"></div>

          <div class="sim-kv">
            <span style="color:var(--ink-secondary)">1. Fresh tyre / out-lap gain</span>
            <span class="mono" style="font-weight:700;color:var(--driver-a)" id="sim-bd-fresh">${currentSim.breakdown.fresh_tyre_gain_s > 0 ? '+' : ''}${currentSim.breakdown.fresh_tyre_gain_s.toFixed(3)} s</span>
          </div>
          <div class="sim-kv">
            <span style="color:var(--ink-secondary)">2. End-of-stint deg &amp; compound</span>
            <span class="mono" style="font-weight:700;" id="sim-bd-deg">${currentSim.breakdown.deg_penalty_s > 0 ? '+' : ''}${currentSim.breakdown.deg_penalty_s.toFixed(3)} s</span>
          </div>
          <div class="sim-kv">
            <span style="color:var(--ink-secondary)">3. Rejoin traffic (<span id="sim-traffic">${currentSim.rejoin_traffic}</span>)</span>
            <span class="mono" style="font-weight:700;" id="sim-bd-traffic">${currentSim.breakdown.traffic_penalty_s > 0 ? '+' : ''}${currentSim.breakdown.traffic_penalty_s.toFixed(3)} s</span>
          </div>
          <div class="sim-kv">
            <span style="color:var(--ink-secondary)">Pit-lane transit loss</span>
            <span class="mono">${currentSim.pit_loss_s.toFixed(1)} s</span>
          </div>

          <button class="btn-volt" id="btn-run-sim" style="width:100%; justify-content:center;">Recalculate scenario →</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="card-head">
          <div>
            <h2 class="card-title">Race stint timeline (Top 10)</h2>
            <p class="card-sub">Exact stint lengths (laps) and pit-lap transitions compared against proposed stop</p>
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
  renderSimulatorSparkline(document.getElementById('sim-sparkline-host'), currentSim.lap_by_lap_delta);
  renderStintTimeline(document.getElementById('stint-timeline-host'), data.stint_timeline, data.total_laps, currentSim.proposed_lap);

  const fmt = (v) => `${v > 0 ? '+' : ''}${v.toFixed(3)} s`;

  const runSim = async () => {
    const proposedLap = Number(document.getElementById('sim-lap-select').value);
    const proposedCompound = document.getElementById('sim-comp-select').value;
    const res = await api.simulatePitStop({
      session_id: state.sessionId,
      driver_code: state.driverA,
      proposed_lap: proposedLap,
      proposed_compound: proposedCompound,
    });
    document.getElementById('sim-verdict-badge').textContent = res.verdict;
    document.getElementById('sim-vs-line').textContent = `L${res.proposed_lap} ${res.proposed_compound} vs L${res.observed_stop_lap} ${res.observed_compound}`;
    const gainEl = document.getElementById('sim-gain-val');
    gainEl.textContent = fmt(res.projected_gain_s);
    gainEl.style.color = res.projected_gain_s < 0 ? 'var(--driver-a)' : 'var(--accent-crimson)';
    document.getElementById('sim-scenario-lbl').textContent = res.scenario_label;
    document.getElementById('sim-traffic').textContent = res.rejoin_traffic;
    document.getElementById('sim-bd-fresh').textContent = fmt(res.breakdown.fresh_tyre_gain_s);
    document.getElementById('sim-bd-deg').textContent = fmt(res.breakdown.deg_penalty_s);
    document.getElementById('sim-bd-traffic').textContent = fmt(res.breakdown.traffic_penalty_s);
    renderSimulatorSparkline(document.getElementById('sim-sparkline-host'), res.lap_by_lap_delta);
    renderStintTimeline(document.getElementById('stint-timeline-host'), data.stint_timeline, data.total_laps, proposedLap);
  };

  document.getElementById('btn-run-sim').addEventListener('click', runSim);
  document.getElementById('sim-lap-select').addEventListener('change', runSim);
  document.getElementById('sim-comp-select').addEventListener('change', runSim);
  root.querySelector('[data-banner-nav]')?.addEventListener('click', (e) => switchView(e.currentTarget.dataset.bannerNav));
}
