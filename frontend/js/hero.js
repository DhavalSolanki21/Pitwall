/** Shared Paddock Edition Hero Band & Dark Paddock Note Banner */

const GP_TITLE_MAP = {
  'Italian GP': 'THE ITALIAN',
  'British GP': 'THE BRITISH',
  'Belgian GP': 'THE BELGIAN',
  'Japanese GP': 'THE JAPANESE',
  'Monaco GP': 'THE MONACO',
  'Singapore GP': 'THE SINGAPORE',
  'São Paulo GP': 'THE SÃO PAULO',
  'Austrian GP': 'THE AUSTRIAN',
};

export function renderHeroBand(overview = {}, subtitleText = '') {
  const season = overview.season || 2025;
  const grand_prix = overview.grand_prix || 'Grand Prix';
  const total_laps = overview.total_laps || 50;
  const circuit = overview.circuit || { short_name: 'CIRCUIT', name: 'Circuit', country: '', length_m: 5000, corners_count: 10, image_url: '' };
  const kpis = overview.kpis || { leader_code: '—', leader_name: '', leader_team: '', fastest_lap_formatted: '—', fastest_lap_driver: '—', fastest_lap_num: '—' };
  const topTitle = GP_TITLE_MAP[grand_prix] || `THE ${grand_prix.toUpperCase()}`;
  const kmTotal = (((circuit.length_m || 5000) * total_laps) / 1000).toFixed(2);
  const kmLap = ((circuit.length_m || 5000) / 1000).toFixed(3);

  return `
    <section class="hero-band">
      <div>
        <div class="hero-eyebrow">
          <span class="hero-rule"></span>
          <span>THE PADDOCK EDITION &nbsp;/&nbsp; ${season} SEASON &nbsp;/&nbsp; ${circuit.short_name}</span>
        </div>
        <h1 class="hero-title-top">${topTitle}</h1>
        <div class="hero-title-serif">Grand Prix.</div>
        <p class="hero-lead">${subtitleText}</p>
        <div class="hero-meta">${circuit.country.toUpperCase()} &nbsp;/&nbsp; ${circuit.name.toUpperCase()}</div>
      </div>

      <div class="fig-card">
        <div class="fig-header">
          <span>FIG. 01 &nbsp;/&nbsp; CIRCUIT MAP</span>
          <span>${circuit.short_name}</span>
        </div>
        <div style="position:relative; height:195px; display:grid; place-items:center;">
          <svg viewBox="0 0 400 200" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none;">
            <circle cx="200" cy="100" r="36" fill="none" stroke="rgba(20,21,23,0.08)" stroke-dasharray="3 3" />
            <circle cx="200" cy="100" r="68" fill="none" stroke="rgba(20,21,23,0.06)" />
            <line x1="200" y1="75" x2="200" y2="125" stroke="rgba(20,21,23,0.08)" />
            <line x1="175" y1="100" x2="225" y2="100" stroke="rgba(20,21,23,0.08)" />
          </svg>
          <img src="${circuit.image_url}" alt="${circuit.name} layout" class="circuit-png-ink" style="max-height:175px; max-width:90%; object-fit:contain; position:relative; z-index:2;" />
          <span class="mono" style="position:absolute; right:10px; bottom:8px; font-size:10px; color:var(--ink-muted);">N ↑</span>
        </div>
        <div class="fig-footer">
          <span>${circuit.name.toUpperCase()}</span>
          <span style="color:var(--accent-crimson); font-weight:600;">● START / FINISH</span>
        </div>
      </div>
    </section>

    <div class="grid-4">
      <div class="kpi-card">
        <div class="kpi-label">01 / RACE DISTANCE</div>
        <div class="kpi-value">${total_laps} laps</div>
        <div class="kpi-meta">${kmTotal} km total</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">02 / CIRCUIT LENGTH</div>
        <div class="kpi-value">${kmLap} km</div>
        <div class="kpi-meta">${circuit.corners_count} key corners</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">03 / RACE LEADER</div>
        <div class="kpi-value" style="color:var(--driver-a)">${kpis.leader_code}</div>
        <div class="kpi-meta">${kpis.leader_name} · ${kpis.leader_team}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">04 / FASTEST LAP</div>
        <div class="kpi-value">${kpis.fastest_lap_formatted}</div>
        <div class="kpi-meta">${kpis.fastest_lap_driver} · Lap ${kpis.fastest_lap_num}</div>
      </div>
    </div>
  `;
}

export function renderPaddockBanner(sectionNum, headline, ctaLabel, targetView) {
  return `
    <div class="paddock-banner">
      <div>
        <div class="paddock-note-tag">PADDOCK NOTE &nbsp;/&nbsp; ${sectionNum}</div>
        <div class="paddock-note-text">${headline}</div>
      </div>
      <button class="btn-volt" data-banner-nav="${targetView}">${ctaLabel} ↗</button>
    </div>
  `;
}
