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

  const renderSimDetails = (sim) => {
    const isGain = sim.projected_gain_s <= 0;
    const verdictColor = isGain ? '#0d9488' : '#d92d20';
    return `
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin:12px 0;">
        <div style="background:#faf9f5; border:1px solid var(--border-hairline); border-radius:8px; padding:8px 10px;">
          <div class="mono" style="font-size:9.5px; color:var(--ink-muted);">BASELINE STOP</div>
          <div class="mono" style="font-size:13px; font-weight:700;">L${sim.observed_stop_lap} · ${sim.observed_compound}</div>
        </div>
        <div style="background:#faf9f5; border:1px solid var(--border-hairline); border-radius:8px; padding:8px 10px;">
          <div class="mono" style="font-size:9.5px; color:var(--ink-muted);">PROPOSED STOP</div>
          <div class="mono" style="font-size:13px; font-weight:700; color:var(--accent-crimson);">L${sim.proposed_lap} · ${sim.proposed_compound}</div>
        </div>
      </div>

      <div class="sim-result-box">
        <div class="kpi-label" style="margin-bottom:2px;">NET FINISH-TIME DELTA</div>
        <div class="sim-gain" style="color:${verdictColor};">${sim.projected_gain_s > 0 ? '+' : ''}${sim.projected_gain_s.toFixed(3)} s</div>
        <div class="mono" style="font-size:11px; font-weight:700; color:${verdictColor};">${sim.verdict}</div>
        <div class="card-sub" style="margin-top:4px;">${sim.scenario_label}</div>
      </div>

      <div class="sim-kv"><span style="color:var(--ink-secondary)">Fresh-tyre pace delta</span><span class="mono">${sim.fresh_tyre_gain_s > 0 ? '+' : ''}${sim.fresh_tyre_gain_s.toFixed(3)} s</span></div>
      <div class="sim-kv"><span style="color:var(--ink-secondary)">Compound / deg delta</span><span class="mono">${sim.deg_penalty_s > 0 ? '+' : ''}${sim.deg_penalty_s.toFixed(3)} s</span></div>
      <div class="sim-kv"><span style="color:var(--ink-secondary)">Pit-lane loss</span><span class="mono">${sim.pit_loss_s.toFixed(1)} s</span></div>
      <div class="sim-kv"><span style="color:var(--ink-secondary)">Traffic at rejoin</span><span class="mono">${sim.rejoin_traffic}</span></div>
    `;
  };

  root.innerHTML = `
    <div class="view-animate">
      ${renderHeroBand(overview, 'Fuel- and temperature-corrected compound wear curves with transparent pit-stop simulation.')}

      <div class="section-bar">
        <span><span class="section-bar-num">02</span> &nbsp;/&nbsp; TYRE STRATEGY &amp; DEGRADATION</span>
        <span>${overview.circuit.short_name} &nbsp;/&nbsp; SCIPY ROBUST MODEL</span>
      </div>

      <div class="grid-split-wide">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Fuel-corrected degradation</h2>
              <p class="card-sub">SciPy siegelslopes robust fit by compound · Normalized for ${overview.circuit.track_temp_c}°C track temp</p>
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
          <h2 class="card-title" style="margin-bottom:4px;">Pit-stop undercut model</h2>
          <p class="card-sub" style="margin-bottom:12px;">Test pitting ${state.driverA} earlier or later vs. observed race stop</p>

          <div style="display:flex; gap:10px; justify-content:space-between; flex-wrap:wrap;">
            <label class="pill-select">
              <span>Proposed lap</span>
              <select id="sim-lap-select">
                ${lapChoices.map((l) => `<option value="${l}" ${l === currentSim.proposed_lap ? 'selected' : ''}>L${l}</option>`).join('')}
              </select>
            </label>
            <label class="pill-select">
              <span>Tyre</span>
              <select id="sim-comp-select">
                <option value="Soft" ${currentSim.proposed_compound === 'Soft' ? 'selected' : ''}>Soft</option>
                <option value="Medium" ${currentSim.proposed_compound === 'Medium' ? 'selected' : ''}>Medium</option>
                <option value="Hard" ${currentSim.proposed_compound === 'Hard' ? 'selected' : ''}>Hard</option>
              </select>
            </label>
          </div>

          <div id="sim-details-host">${renderSimDetails(currentSim)}</div>

          <button class="btn-volt" id="btn-run-sim" style="width:100%; justify-content:center;">Run scenario →</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="card-head">
          <div>
            <h2 class="card-title">Race stint timeline (Top 10)</h2>
            <p class="card-sub">Stint lengths (laps) and pit-lap transitions · Red dashed line tracks proposed stop</p>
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
    document.getElementById('sim-details-host').innerHTML = renderSimDetails(res);
    renderStintTimeline(document.getElementById('stint-timeline-host'), data.stint_timeline, data.total_laps, proposedLap);
  };

  document.getElementById('btn-run-sim').addEventListener('click', runSim);
  document.getElementById('sim-lap-select').addEventListener('change', runSim);
  document.getElementById('sim-comp-select').addEventListener('change', runSim);
  root.querySelector('[data-banner-nav]')?.addEventListener('click', (e) => switchView(e.currentTarget.dataset.bannerNav));
}
