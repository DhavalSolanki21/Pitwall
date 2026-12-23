import { api } from '../api.js';
import { renderCircuitSvg } from '../trackMap.js';

export async function renderTrackMap(root, state, switchView) {
  const data = await api.getTrackMap(state.sessionId, state.driverA, state.driverB);
  const { circuit_name, circuit_short, points, corners, micro_sectors, driver_a, driver_b, summary } = data;

  root.innerHTML = `
    <div class="view-animate">
      <div class="view-header">
        <div>
          <div class="view-eyebrow">04 &nbsp;/&nbsp; ${circuit_short}</div>
          <h1 class="view-title">Micro-sector dominance</h1>
          <p class="view-subtitle">See who gains time, corner by corner.</p>
        </div>
        <div class="replay-pill"><span class="status-dot"></span> DUCKDB REPLAY</div>
      </div>

      <div class="grid-split-wide">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">${circuit_name}</h2>
              <p class="card-sub">Colour shows the faster driver through each micro-sector</p>
            </div>
          </div>
          <div id="full-track-map"></div>
          <div class="legend-row" style="margin-top:12px;">
            <span class="legend-item"><span class="legend-dot" style="background:var(--driver-a)"></span>${driver_a.code} · ${driver_a.team}</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--driver-b)"></span>${driver_b.code} · ${driver_b.team}</span>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Sector advantage</h2>
              <p class="card-sub">Micro-sector delta breakdown</p>
            </div>
          </div>
          <div id="sector-list">
            ${micro_sectors.map((ms) => {
              const color = ms.faster_driver === driver_a.code ? 'var(--driver-a)' : 'var(--driver-b)';
              return `
                <div class="sector-item" data-seg="${ms.segment_idx}">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <span class="sector-idx">0${ms.segment_idx}</span>
                    <div>
                      <div style="font-size:13px;font-weight:600;">${ms.name}</div>
                      <div class="mono" style="font-size:11px;color:${color}">${ms.faster_driver}</div>
                    </div>
                  </div>
                  <div class="mono" style="font-size:12.5px;color:${color}">-${ms.delta_s.toFixed(3)} s</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="grid-3">
        <div class="card">
          <div class="kpi-label">DECISIVE SEGMENT</div>
          <div class="kpi-value" style="font-size:20px;color:${summary.decisive_winner === driver_a.code ? 'var(--driver-a)' : 'var(--driver-b)'}">${summary.decisive_segment}</div>
          <div class="kpi-meta">${summary.decisive_winner} gains ${summary.decisive_delta_s.toFixed(3)} s through the sequence.</div>
        </div>
        <div class="card">
          <div class="kpi-label">REFERENCE ADVANTAGE</div>
          <div class="kpi-value" style="font-size:22px;color:var(--driver-a)">${summary.reference_advantage_s.toFixed(3)} s</div>
          <div class="kpi-meta">${summary.reference_winner} net advantage across six segments.</div>
        </div>
        <div class="card">
          <div class="kpi-label">COMPARE DRIVER INPUT</div>
          <div class="kpi-value" style="font-size:20px;color:var(--accent-volt)">Head-to-head trace</div>
          <div class="kpi-meta" style="margin-bottom:10px;">Inspect speed, brake and delta channels.</div>
          <button class="btn-ghost" id="btn-open-telem">Open telemetry ↗</button>
        </div>
      </div>
    </div>
  `;

  renderCircuitSvg(document.getElementById('full-track-map'), {
    points,
    microSectors: micro_sectors,
    corners,
    driverA: driver_a.code,
    driverB: driver_b.code,
    circuitShort: circuit_short,
    showCorners: true,
    height: 360,
    onHoverSector: (segIdx) => {
      document.querySelectorAll('.sector-item').forEach((el) => {
        el.classList.toggle('active', Number(el.dataset.seg) === segIdx);
      });
    },
  });

  document.getElementById('btn-open-telem').addEventListener('click', () => switchView('telemetry'));
}
