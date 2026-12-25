import { api } from '../api.js?v=20261228';
import { renderCircuitSvg } from '../trackMap.js?v=20261227';
import { renderHeroBand, renderPaddockBanner } from '../hero.js?v=20261227';

export async function renderTrackMap(root, state, switchView) {
  const [overview, data] = await Promise.all([
    api.getOverview(state.sessionId, state.driverA, state.driverB),
    api.getTrackMap(state.sessionId, state.driverA, state.driverB),
  ]);
  const circuit_name = data.circuit_name || overview.circuit?.name || 'Circuit';
  const circuit_short = data.circuit_short || overview.circuit?.short_name || 'CIRCUIT';
  const points = Array.isArray(data.points) ? data.points : [];
  const corners = Array.isArray(data.corners) ? data.corners : [];
  const micro_sectors = Array.isArray(data.micro_sectors) ? data.micro_sectors : [];
  const driver_a = data.driver_a || { code: state.driverA, team: '', color: '#0d9488' };
  const driver_b = data.driver_b || { code: state.driverB, team: '', color: '#ea580c' };
  const summary = data.summary || { decisive_segment: '—', decisive_winner: state.driverA, decisive_delta_s: 0, reference_advantage_s: 0, reference_winner: state.driverA };
  const colorA = driver_a.color || '#0d9488';
  const colorB = colorA.toLowerCase() === (driver_b.color || '').toLowerCase() ? '#141517' : (driver_b.color || '#ea580c');

  root.innerHTML = `
    <div class="view-animate">
      ${renderHeroBand(overview, 'Corner-by-corner 25-micro-sector dominance traced directly from circuit outlines.')}

      <div class="section-bar">
        <span><span class="section-bar-num">04</span> &nbsp;/&nbsp; 25-MICRO-SECTOR DOMINANCE</span>
        <span>${circuit_short} &nbsp;/&nbsp; CIRCUIT ANALYSIS</span>
      </div>

      <div class="grid-split-wide">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">${circuit_name}</h2>
              <p class="card-sub">Colour shows the faster driver through each of 25 telemetry micro-sectors</p>
            </div>
          </div>
          <div id="full-track-map"></div>
          <div class="legend-row" style="margin-top:12px;">
            <span class="legend-item"><span class="legend-dot" style="background:${colorA}"></span>${driver_a.code} · ${driver_a.team}</span>
            <span class="legend-item"><span class="legend-dot" style="background:${colorB}"></span>${driver_b.code} · ${driver_b.team}</span>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Sector advantage (25 bins)</h2>
              <p class="card-sub">Scrollable telemetry micro-sector breakdown</p>
            </div>
          </div>
          <div id="sector-list" style="max-height:390px; overflow-y:auto; padding-right:4px;">
            ${micro_sectors.map((ms) => {
              const color = ms.faster_driver === driver_a.code ? colorA : colorB;
              return `
                <div class="sector-item" data-seg="${ms.segment_idx}">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <span class="sector-idx">${String(ms.segment_idx).padStart(2, '0')}</span>
                    <div>
                      <div style="font-size:12.5px;font-weight:600;">${ms.name}</div>
                      <div class="mono" style="font-size:10.5px;color:${color}">${ms.faster_driver} · ${Math.round(ms.start_dist_m)}–${Math.round(ms.end_dist_m)}m</div>
                    </div>
                  </div>
                  <div class="mono" style="font-size:12px;font-weight:600;color:${color}">-${ms.delta_s.toFixed(3)} s</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="grid-3">
        <div class="card">
          <div class="kpi-label">DECISIVE SEGMENT</div>
          <div class="kpi-value" style="font-size:20px;color:${summary.decisive_winner === driver_a.code ? colorA : colorB}">${summary.decisive_segment}</div>
          <div class="kpi-meta">${summary.decisive_winner} gains ${summary.decisive_delta_s.toFixed(3)} s through the sequence.</div>
        </div>
        <div class="card">
          <div class="kpi-label">REFERENCE ADVANTAGE</div>
          <div class="kpi-value" style="font-size:22px;color:${colorA}">${summary.reference_advantage_s.toFixed(3)} s</div>
          <div class="kpi-meta">${summary.reference_winner} net advantage across all 25 micro-sectors.</div>
        </div>
        <div class="card">
          <div class="kpi-label">COMPARE DRIVER INPUT</div>
          <div class="kpi-value" style="font-size:20px;">Head-to-head trace</div>
          <div class="kpi-meta" style="margin-bottom:10px;">Inspect speed, brake and delta channels.</div>
          <button class="btn-ghost" id="btn-open-telem">Open telemetry ↗</button>
        </div>
      </div>

      ${renderPaddockBanner('04', 'Every tenth gained in high-speed complexes compounds over a full stint.', 'Query SQL warehouse', 'sql')}
    </div>
  `;

  renderCircuitSvg(document.getElementById('full-track-map'), {
    points,
    microSectors: micro_sectors,
    corners,
    driverA: driver_a.code,
    driverB: driver_b.code,
    colorA,
    colorB,
    circuitShort: circuit_short,
    showCorners: true,
    height: 365,
    onHoverSector: (segIdx) => {
      document.querySelectorAll('.sector-item').forEach((el) => {
        el.classList.toggle('active', Number(el.dataset.seg) === segIdx);
      });
    },
  });

  document.getElementById('btn-open-telem').addEventListener('click', () => switchView('telemetry'));
  root.querySelector('[data-banner-nav]')?.addEventListener('click', (e) => switchView(e.currentTarget.dataset.bannerNav));
}
