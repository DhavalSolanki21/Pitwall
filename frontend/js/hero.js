/** Shared Paddock Edition Hero Band, Constructor Car Specs Strip & Dark Paddock Note Banner */

const GP_TITLE_MAP = {
  'Bahrain GP': 'THE BAHRAIN',
  'Saudi Arabian GP': 'THE SAUDI ARABIAN',
  'Australian GP': 'THE AUSTRALIAN',
  'Japanese GP': 'THE JAPANESE',
  'Chinese GP': 'THE CHINESE',
  'Miami GP': 'THE MIAMI',
  'Emilia Romagna GP': 'THE EMILIA ROMAGNA',
  'Monaco GP': 'THE MONACO',
  'Canadian GP': 'THE CANADIAN',
  'Spanish GP': 'THE SPANISH',
  'Austrian GP': 'THE AUSTRIAN',
  'British GP': 'THE BRITISH',
  'Hungarian GP': 'THE HUNGARIAN',
  'Belgian GP': 'THE BELGIAN',
  'Dutch GP': 'THE DUTCH',
  'Italian GP': 'THE ITALIAN',
  'Azerbaijan GP': 'THE AZERBAIJAN',
  'Singapore GP': 'THE SINGAPORE',
  'United States GP': 'THE UNITED STATES',
  'Mexico City GP': 'THE MEXICO CITY',
  'São Paulo GP': 'THE SÃO PAULO',
  'Las Vegas GP': 'THE LAS VEGAS',
  'Qatar GP': 'THE QATAR',
  'Abu Dhabi GP': 'THE ABU DHABI',
};

export function renderHeroBand(overview = {}, subtitleText = '') {
  const season = overview.season || 2025;
  const grand_prix = overview.grand_prix || 'Grand Prix';
  const total_laps = overview.total_laps || 50;
  const circuit = overview.circuit || { short_name: 'CIRCUIT', name: 'Circuit', country: '', length_m: 5000, corners_count: 10, image_url: '', points: [] };
  const kpis = overview.kpis || { leader_code: '—', leader_name: '', leader_team: '', leader_chassis: '', fastest_lap_formatted: '—', fastest_lap_driver: '—', fastest_lap_num: '—' };
  const topTitle = GP_TITLE_MAP[grand_prix] || `THE ${grand_prix.toUpperCase()}`;
  const kmTotal = (((circuit.length_m || 5000) * total_laps) / 1000).toFixed(2);
  const kmLap = ((circuit.length_m || 5000) / 1000).toFixed(3);
  const pts = Array.isArray(circuit.points) ? circuit.points : [];
  const fullPath = pts.length ? pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + ' Z' : '';
  const sfLeadPts = pts.length >= 22 ? [...pts.slice(-14), ...pts.slice(0, 8)] : [];
  const sfPath = sfLeadPts.length ? sfLeadPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') : '';
  const sfPt = pts[0] || { x: 500, y: 500 };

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
        <div style="position:relative; height:205px; display:grid; place-items:center;">
          <svg viewBox="60 30 880 540" style="width:100%; height:100%; display:block;">
            <circle cx="500" cy="300" r="85" fill="none" stroke="rgba(20,21,23,0.08)" stroke-dasharray="5 5" />
            <circle cx="500" cy="300" r="165" fill="none" stroke="rgba(20,21,23,0.06)" />
            <line x1="500" y1="240" x2="500" y2="360" stroke="rgba(20,21,23,0.08)" />
            <line x1="440" y1="300" x2="560" y2="300" stroke="rgba(20,21,23,0.08)" />
            ${fullPath ? `<path d="${fullPath}" fill="none" stroke="#141517" stroke-width="11" stroke-linejoin="round" stroke-linecap="round" />` : ''}
            ${sfPath ? `<path d="${sfPath}" fill="none" stroke="#d92d20" stroke-width="12" stroke-linecap="round" />` : ''}
            <circle cx="${sfPt.x}" cy="${sfPt.y}" r="11" fill="#ffffff" stroke="#d92d20" stroke-width="5" />
          </svg>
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
        <div class="kpi-meta">${kpis.leader_name} · ${kpis.leader_team}${kpis.leader_chassis ? ` (${kpis.leader_chassis})` : ''}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">04 / FASTEST LAP</div>
        <div class="kpi-value">${kpis.fastest_lap_formatted}</div>
        <div class="kpi-meta">${kpis.fastest_lap_driver} · Lap ${kpis.fastest_lap_num}</div>
      </div>
    </div>
  `;
}

export function renderCarsSpecCard(season, aeroEra = '', seasonCars = []) {
  const cars = Array.isArray(seasonCars) ? seasonCars : [];
  if (!cars.length) return '';
  return `
    <div class="card" style="margin-bottom:20px;">
      <div class="card-head">
        <div>
          <h2 class="card-title">${season} Constructor Chassis &amp; Power Unit Grid</h2>
          <p class="card-sub">${aeroEra} · Distinct Car 1 (solid) vs Car 2 (dashed) team livery colors</p>
        </div>
        <span class="mono" style="font-size:11px; color:var(--ink-muted);">10 CONSTRUCTORS · 20 CARS</span>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 220px), 1fr)); gap:10px;">
        ${cars.map((c) => `
          <div style="background:#faf9f5; border:1px solid var(--border-hairline); border-radius:10px; padding:11px 13px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="font-weight:700; font-size:13px;">${c.team}</span>
              <span class="mono" style="font-size:11px; font-weight:700; color:var(--accent-crimson);">${c.chassis}</span>
            </div>
            <div class="mono" style="font-size:10.5px; color:var(--ink-secondary); margin-bottom:8px;">
              ${c.power_unit} · ${c.min_weight_kg} kg · ${c.top_speed_kph} km/h
            </div>
            <div style="display:flex; gap:10px; font-family:var(--font-mono); font-size:11px; font-weight:700;">
              <span style="display:inline-flex; align-items:center; gap:5px; color:${c.color_primary};">
                <span style="width:12px; border-top:2.5px solid ${c.color_primary};"></span>${c.driver_1}
              </span>
              <span style="display:inline-flex; align-items:center; gap:5px; color:${c.color_secondary};">
                <span style="width:12px; border-top:2.5px dashed ${c.color_secondary};"></span>${c.driver_2}
              </span>
            </div>
          </div>
        `).join('')}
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
