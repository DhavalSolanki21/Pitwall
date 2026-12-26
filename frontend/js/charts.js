/** Interactive Paddock Edition Charts (20-Driver Bump, 20-Driver Gap Trace, Simulator Sparkline, Telemetry, Degradation, Stint Timeline) */

const COMPOUND_COLORS = {
  Soft: '#ef4444',
  Medium: '#eab308',
  Hard: '#e5e7eb',
  Intermediate: '#22c55e',
  Wet: '#3b82f6',
};

export function renderPositionsBumpChart(container, positionsTrace = [], totalLaps = 50) {
  const safeTrace = Array.isArray(positionsTrace) ? positionsTrace : [];
  if (safeTrace.length === 0) {
    container.innerHTML = '<div class="mono" style="padding:14px;color:var(--ink-muted);">Position trace unavailable for this session.</div>';
    return;
  }
  const numDrivers = safeTrace.length;
  const ROW_H = 26;
  const PAD_T = 22;
  const PAD_B = 34;
  const W = Math.max(1140, totalLaps * 22);
  const H = PAD_T + (numDrivers - 1) * ROW_H + PAD_B;
  const pad = { l: 16, r: 16 };
  const plotW = W - pad.l - pad.r;

  const xOf = (lap) => pad.l + ((lap - 1) / Math.max(1, totalLaps - 1)) * plotW;
  const yOf = (pos) => PAD_T + (pos - 1) * ROW_H;

  const yGrid = Array.from({ length: numDrivers }, (_, i) => i + 1).map((pos) => {
    const y = yOf(pos);
    return `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="rgba(20,21,23,0.06)" />`;
  }).join('');

  const xGrid = [];
  for (let l = 1; l <= totalLaps; l += 2) xGrid.push(l);
  if (xGrid[xGrid.length - 1] !== totalLaps) xGrid.push(totalLaps);

  const xGridSvg = xGrid.map((lap) => {
    const x = xOf(lap);
    return `
      <line x1="${x}" y1="${PAD_T - 8}" x2="${x}" y2="${yOf(numDrivers) + 8}" stroke="rgba(20,21,23,0.045)" />
      <text x="${x}" y="${H - 10}" text-anchor="middle" fill="#8a857b" font-family="JetBrains Mono" font-size="10">${lap}</text>
    `;
  }).join('');

  // Smooth cubic S-curves between laps for clean overtaking arcs
  const buildSmoothPath = (pts) => {
    if (!pts.length) return '';
    let d = `M${xOf(pts[0].lap).toFixed(1)},${yOf(pts[0].pos).toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const x1 = xOf(pts[i - 1].lap);
      const y1 = yOf(pts[i - 1].pos);
      const x2 = xOf(pts[i].lap);
      const y2 = yOf(pts[i].pos);
      const mx = ((x1 + x2) * 0.5).toFixed(1);
      d += ` C${mx},${y1.toFixed(1)} ${mx},${y2.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
    }
    return d;
  };

  const linesSvg = safeTrace.map((drv) => {
    const pts = Array.isArray(drv.points) ? drv.points : [];
    const dAttr = buildSmoothPath(pts);
    const dash = drv.line_style === 'dashed' ? 'stroke-dasharray="7 3"' : '';
    const pitBadges = pts.filter((p) => p.is_pit).map((p) => {
      const cx = xOf(p.lap);
      const cy = yOf(p.pos);
      const compLetter = (p.compound || 'M')[0].toUpperCase();
      const compColor = COMPOUND_COLORS[p.compound] || '#e5e7eb';
      return `
        <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)})">
          <circle r="7.5" fill="#141517" stroke="${compColor}" stroke-width="2" />
          <text y="3.1" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono" font-size="8.5" font-weight="700">${compLetter}</text>
        </g>
      `;
    }).join('');

    return `
      <g class="bump-drv-group" data-drv="${drv.driver}" style="cursor:pointer; transition: opacity 150ms ease;">
        <path d="${dAttr}" fill="none" stroke="${drv.color || '#141517'}" ${dash} stroke-width="2.2" stroke-linecap="round" opacity="0.92" />
        ${pitBadges}
      </g>
    `;
  }).join('');

  const leftLabels = Array.from({ length: numDrivers }, (_, i) => `<div style="height:${ROW_H}px;display:grid;place-items:center;font-family:var(--font-mono);font-size:10.5px;color:var(--ink-muted);">P${i + 1}</div>`).join('');
  const rightDrivers = [...safeTrace]
    .sort((a, b) => (a.finish_pos ?? 99) - (b.finish_pos ?? 99))
    .map((d) => `
      <div style="height:${ROW_H}px;display:flex;align-items:center;">
        <button class="driver-pill-btn bump-hover-btn" data-drv="${d.driver}" style="display:inline-flex;align-items:center;justify-content:space-between;width:100%;height:22px;padding:0 7px;border-radius:6px;border:1px solid #e3dfd5;background:#ffffff;font-family:var(--font-mono);font-size:10.5px;font-weight:700;cursor:pointer;color:${d.color || '#141517'};">
          <span>${d.driver}</span>
          <span style="width:11px;border-top:2px ${d.line_style === 'dashed' ? 'dashed' : 'solid'} ${d.color || '#141517'};"></span>
        </button>
      </div>
    `).join('');

  container.innerHTML = `
    <div class="bump-scroll-shell" style="display:grid;grid-template-columns:44px minmax(0,1fr) 88px;border:1px solid #e3dfd5;border-radius:12px;background:#faf9f5;overflow:hidden;position:relative;">
      <div class="bump-axis-left" style="background:#f2efe6;border-right:1px solid #e3dfd5;display:flex;flex-direction:column;padding:9px 6px 21px;align-items:center;">${leftLabels}</div>
      <div class="bump-canvas-scroll" style="overflow-x:auto;overflow-y:hidden;min-width:0;">
        <svg viewBox="0 0 ${W} ${H}" style="width:${W}px; height:${H}px; display:block;" id="pos-bump-svg">
          ${yGrid}${xGridSvg}${linesSvg}
        </svg>
      </div>
      <div class="bump-axis-right" style="background:#f2efe6;border-left:1px solid #e3dfd5;display:flex;flex-direction:column;padding:9px 6px 21px;">${rightDrivers}</div>
    </div>
    <div class="mono" style="margin-top:6px; font-size:10.5px; color:var(--ink-muted);">Tip: Hover or click any driver on the right (or any line) to lock &amp; inspect their full race trace.</div>
  `;

  let pinnedDriver = null;
  const applyHighlight = (code) => {
    const target = code || pinnedDriver;
    container.querySelectorAll('.bump-drv-group').forEach((g) => {
      const match = g.dataset.drv === target;
      g.style.opacity = !target ? '0.95' : (match ? '1' : '0.12');
      const p = g.querySelector('path');
      if (p) p.setAttribute('stroke-width', match && target ? '3.4' : '2.2');
    });
    container.querySelectorAll('.bump-hover-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.drv === target);
    });
  };

  container.querySelectorAll('.bump-hover-btn, .bump-drv-group').forEach((el) => {
    const code = el.dataset.drv;
    el.addEventListener('mouseenter', () => applyHighlight(code));
    el.addEventListener('mouseleave', () => applyHighlight(null));
    el.addEventListener('click', () => {
      pinnedDriver = pinnedDriver === code ? null : code;
      applyHighlight(pinnedDriver);
    });
  });
}

export function renderGapTraceChart(container, rawTraces = [], totalLaps = 50, rainPhase = null, selectedDrivers = null) {
  const gapTraces = Array.isArray(rawTraces)
    ? rawTraces
    : Object.entries(rawTraces || {}).map(([drv, pts], idx) => ({
        driver: drv,
        color: ['#0d9488', '#ea580c', '#2563eb'][idx % 3],
        line_style: 'solid',
        points: Array.isArray(pts) ? pts : [],
      }));
  if (gapTraces.length === 0) {
    container.innerHTML = '<div class="mono" style="padding:14px;color:var(--ink-muted);">Gap trace unavailable.</div>';
    return;
  }
  const activeList = selectedDrivers || gapTraces.slice(0, 10).map((d) => d.driver);
  const visibleTraces = gapTraces.filter((d) => activeList.includes(d.driver));

  const W = Math.max(960, totalLaps * 18);
  const H = 300;
  const pad = { l: 44, r: 64, t: 18, b: 30 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;

  const maxGap = Math.max(25, ...visibleTraces.flatMap((d) => (d.points || []).map((p) => p.gap_s)));
  const yMax = Math.min(130, Math.ceil(maxGap / 10) * 10);

  const xOf = (lap) => pad.l + ((lap - 1) / Math.max(1, totalLaps - 1)) * plotW;
  const yOf = (gap) => pad.t + (Math.min(yMax, gap) / yMax) * plotH;

  const stepY = yMax > 60 ? 20 : 10;
  const yTicks = [];
  for (let v = 0; v <= yMax; v += stepY) yTicks.push(v);

  const yGrid = yTicks.map((v) => {
    const y = yOf(v);
    return `
      <line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="rgba(20,21,23,0.06)" />
      <text x="${pad.l - 8}" y="${y + 4}" text-anchor="end" fill="#8a857b" font-family="JetBrains Mono" font-size="10.5">${v === 0 ? '0' : '+' + v}</text>
    `;
  }).join('');

  const xTicks = [];
  for (let l = 1; l <= totalLaps; l += 5) xTicks.push(l);
  if (xTicks[xTicks.length - 1] !== totalLaps) xTicks.push(totalLaps);

  const xGrid = xTicks.map((lap) => {
    const x = xOf(lap);
    return `
      <line x1="${x}" y1="${pad.t}" x2="${x}" y2="${H - pad.b}" stroke="rgba(20,21,23,0.05)" />
      <text x="${x}" y="${H - 8}" text-anchor="middle" fill="#8a857b" font-family="JetBrains Mono" font-size="10.5">${lap}</text>
    `;
  }).join('');

  let rainMarkup = '';
  if (rainPhase && rainPhase.start && rainPhase.end) {
    const rx1 = xOf(rainPhase.start);
    const rx2 = xOf(rainPhase.end);
    rainMarkup = `
      <rect x="${rx1}" y="${pad.t}" width="${rx2 - rx1}" height="${plotH}" fill="rgba(234, 179, 8, 0.13)" />
      <text x="${(rx1 + rx2) / 2}" y="${H - pad.b - 8}" text-anchor="middle" fill="#a16207" font-family="JetBrains Mono" font-size="9.5" letter-spacing="1">RAIN PHASE</text>
    `;
  }

  const linesMarkup = visibleTraces.map((d) => {
    const pts = Array.isArray(d.points) ? d.points : [];
    const dAttr = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.lap).toFixed(1)},${yOf(p.gap_s).toFixed(1)}`).join(' ');
    const dash = d.line_style === 'dashed' ? 'stroke-dasharray="6 3"' : '';
    const last = pts[pts.length - 1];
    return `
      <path d="${dAttr}" fill="none" stroke="${d.color || '#141517'}" ${dash} stroke-width="2" stroke-linejoin="round" />
      ${last ? `<text x="${W - pad.r + 6}" y="${yOf(last.gap_s) + 3}" fill="${d.color || '#141517'}" font-family="JetBrains Mono" font-size="10" font-weight="700">${d.driver}</text>` : ''}
    `;
  }).join('');

  container.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px; max-height:76px; overflow-y:auto;" id="gap-filter-bar">
      <button class="driver-pill-btn" data-mode="all" style="display:inline-flex;align-items:center;padding:3px 8px;border-radius:6px;border:1px solid #e3dfd5;background:#ffffff;font-family:var(--font-mono);font-size:10.5px;font-weight:700;cursor:pointer;">All 20</button>
      <button class="driver-pill-btn" data-mode="top10" style="display:inline-flex;align-items:center;padding:3px 8px;border-radius:6px;border:1px solid #e3dfd5;background:#ffffff;font-family:var(--font-mono);font-size:10.5px;font-weight:700;cursor:pointer;">Top 10</button>
      ${gapTraces.map((d) => `
        <button class="driver-pill-btn ${activeList.includes(d.driver) ? 'active' : ''}" data-drv="${d.driver}" style="display:inline-flex;align-items:center;padding:3px 8px;border-radius:6px;border:1px solid #e3dfd5;background:${activeList.includes(d.driver) ? '#141517' : '#ffffff'};color:${activeList.includes(d.driver) ? '#ffffff' : (d.color || '#141517')};font-family:var(--font-mono);font-size:10.5px;font-weight:700;cursor:pointer;">
          ${d.driver}
        </button>
      `).join('')}
    </div>
    <div class="chart-host" style="background:#faf9f5; border:1px solid var(--border-hairline); border-radius:12px; padding:8px; overflow-x:auto;">
      <svg viewBox="0 0 ${W} ${H}" style="width:${W}px; height:${H}px; display:block;" id="gap-svg">
        ${yGrid}${xGrid}${rainMarkup}${linesMarkup}
        <line id="gap-cursor" x1="0" y1="${pad.t}" x2="0" y2="${H - pad.b}" stroke="rgba(217,45,32,0.55)" stroke-dasharray="3 3" style="display:none;" />
      </svg>
      <div class="chart-tooltip" id="gap-tooltip"></div>
    </div>
  `;

  container.querySelectorAll('#gap-filter-bar [data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.mode === 'all' ? gapTraces.map((d) => d.driver) : gapTraces.slice(0, 10).map((d) => d.driver);
      renderGapTraceChart(container, gapTraces, totalLaps, rainPhase, next);
    });
  });

  container.querySelectorAll('#gap-filter-bar [data-drv]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.drv;
      const next = activeList.includes(code)
        ? (activeList.length > 1 ? activeList.filter((c) => c !== code) : activeList)
        : [...activeList, code];
      renderGapTraceChart(container, gapTraces, totalLaps, rainPhase, next);
    });
  });

  const svg = container.querySelector('#gap-svg');
  const cursor = container.querySelector('#gap-cursor');
  const tooltip = container.querySelector('#gap-tooltip');

  svg.addEventListener('mousemove', (e) => {
    const rect = svg.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    if (relX < pad.l || relX > W - pad.r) {
      cursor.style.display = 'none';
      tooltip.style.display = 'none';
      return;
    }
    const lap = Math.max(1, Math.min(totalLaps, Math.round(1 + ((relX - pad.l) / plotW) * (totalLaps - 1))));
    const cx = xOf(lap);
    cursor.setAttribute('x1', cx);
    cursor.setAttribute('x2', cx);
    cursor.style.display = 'block';

    const rowsHtml = visibleTraces.slice(0, 8).map((d) => {
      const pt = d.points.find((p) => p.lap === lap);
      const val = pt ? (pt.gap_s === 0 ? 'LEADER' : `+${pt.gap_s.toFixed(2)}s`) : '-';
      return `<div><span style="color:${d.color}">● ${d.driver}</span>: ${val}</div>`;
    }).join('');
    tooltip.innerHTML = `<div style="color:var(--accent-volt);margin-bottom:3px;">LAP ${lap}</div>${rowsHtml}`;
    tooltip.style.display = 'block';
    tooltip.style.left = `${Math.min(rect.width - 140, e.clientX - rect.left + 12)}px`;
    tooltip.style.top = '12px';
  });

  svg.addEventListener('mouseleave', () => {
    cursor.style.display = 'none';
    tooltip.style.display = 'none';
  });
}

export function renderSimulatorSparkline(container, curve) {
  if (!curve || curve.length < 2) {
    container.innerHTML = '';
    return;
  }
  const W = 380;
  const H = 110;
  const pad = { l: 36, r: 12, t: 12, b: 22 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;

  const minL = curve[0].lap;
  const maxL = curve[curve.length - 1].lap;
  const minD = Math.min(-3, ...curve.map((p) => p.delta_s));
  const maxD = Math.max(24, ...curve.map((p) => p.delta_s));

  const xOf = (lap) => pad.l + ((lap - minL) / Math.max(1, maxL - minL)) * plotW;
  const yOf = (d) => pad.t + plotH - ((d - minD) / Math.max(1, maxD - minD)) * plotH;
  const zeroY = yOf(0);
  const pathD = curve.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.lap).toFixed(1)},${yOf(p.delta_s).toFixed(1)}`).join(' ');

  container.innerHTML = `
    <div style="background:#faf9f5; border:1px solid var(--border-hairline); border-radius:10px; padding:6px; margin-bottom:12px;">
      <div class="mono" style="font-size:9.5px;color:var(--ink-muted);padding:0 6px;">CROSSOVER CURVE (NEGATIVE = GAIN AHEAD OF BASELINE)</div>
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
        <line x1="${pad.l}" y1="${zeroY}" x2="${W - pad.r}" y2="${zeroY}" stroke="rgba(20,21,23,0.22)" stroke-dasharray="3 3" />
        <text x="${pad.l - 6}" y="${zeroY + 3}" text-anchor="end" fill="#8a857b" font-family="JetBrains Mono" font-size="9">0s</text>
        <path d="${pathD}" fill="none" stroke="#d92d20" stroke-width="2.2" />
        <text x="${pad.l}" y="${H - 5}" fill="#8a857b" font-family="JetBrains Mono" font-size="9">L${minL}</text>
        <text x="${W - pad.r}" y="${H - 5}" text-anchor="end" fill="#8a857b" font-family="JetBrains Mono" font-size="9">L${maxL}</text>
      </svg>
    </div>
  `;
}

export function renderSpeedDeltaHero(container, channels = {}, driverA = 'A', driverB = 'B', colorA = '#0d9488', colorB = '#ea580c') {
  const ta = Array.isArray(channels?.driver_a) ? channels.driver_a : [];
  const tb = Array.isArray(channels?.driver_b) ? channels.driver_b : [];
  const delta = Array.isArray(channels?.delta) ? channels.delta : [];
  if (!ta.length || !tb.length) {
    container.innerHTML = '<div class="mono" style="padding:14px;color:var(--ink-muted);">Telemetry data unavailable.</div>';
    return;
  }

  const maxDist = ta[ta.length - 1].distance_m || 5793;
  const W = 740;
  const H = 290;
  const pad = { l: 46, r: 20, t: 18, b: 30 };
  const plotW = W - pad.l - pad.r;

  const xOf = (d) => pad.l + (d / maxDist) * plotW;
  const ySpd = (s) => 18 + 150 - ((Math.max(60, Math.min(350, s)) - 60) / 290) * 150;
  const yDel = (d) => 200 + 55 - ((Math.max(-0.6, Math.min(0.6, d)) + 0.6) / 1.2) * 55;

  const spdGrid = [120, 220, 320].map((v) => {
    const y = ySpd(v);
    return `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="rgba(20,21,23,0.06)" />
            <text x="${pad.l - 8}" y="${y + 4}" text-anchor="end" fill="#8a857b" font-family="JetBrains Mono" font-size="10">${v}</text>`;
  }).join('');

  const kmTicks = [0, 1, 2, 3, 4, 5, +(maxDist / 1000).toFixed(2)].filter((k) => k * 1000 <= maxDist + 20).map((km) => {
    const x = xOf(km * 1000);
    return `<line x1="${x}" y1="18" x2="${x}" y2="255" stroke="rgba(20,21,23,0.05)" stroke-dasharray="3 3" />
            <text x="${x}" y="${H - 8}" text-anchor="middle" fill="#8a857b" font-family="JetBrains Mono" font-size="10">${km}</text>`;
  }).join('');

  const pathA = ta.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.distance_m).toFixed(1)},${ySpd(p.speed_kph).toFixed(1)}`).join(' ');
  const pathB = tb.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.distance_m).toFixed(1)},${ySpd(p.speed_kph).toFixed(1)}`).join(' ');
  const pathD = delta.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.distance_m).toFixed(1)},${yDel(p.delta_s).toFixed(1)}`).join(' ');
  const zeroY = yDel(0);
  const areaD = `${pathD} L${xOf(maxDist).toFixed(1)},${zeroY} L${xOf(0).toFixed(1)},${zeroY} Z`;

  container.innerHTML = `
    <div style="background:#faf9f5; border:1px solid var(--border-hairline); border-radius:12px; padding:8px;">
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
        <text x="12" y="14" fill="#8a857b" font-family="JetBrains Mono" font-size="9.5">KM/H</text>
        <text x="12" y="205" fill="#d92d20" font-family="JetBrains Mono" font-size="9.5">Δ S</text>
        ${spdGrid}${kmTicks}
        <path d="${pathB}" fill="none" stroke="${colorB}" stroke-width="2" />
        <path d="${pathA}" fill="none" stroke="${colorA}" stroke-width="2" />
        <line x1="${pad.l}" y1="${zeroY}" x2="${W - pad.r}" y2="${zeroY}" stroke="rgba(217,45,32,0.28)" stroke-dasharray="3 3" />
        <path d="${areaD}" fill="rgba(217, 45, 32, 0.08)" />
        <path d="${pathD}" fill="none" stroke="#d92d20" stroke-width="2" />
      </svg>
    </div>
  `;
}

export function renderTelemetryStack(container, channels = {}, driverA = 'A', driverB = 'B', onCursorMove = null, colorA = '#0d9488', colorB = '#ea580c') {
  const ta = Array.isArray(channels?.driver_a) ? channels.driver_a : [];
  const tb = Array.isArray(channels?.driver_b) ? channels.driver_b : [];
  const delta = Array.isArray(channels?.delta) ? channels.delta : [];
  if (!ta.length || !tb.length) {
    container.innerHTML = '<div class="mono" style="padding:14px;color:var(--ink-muted);">Telemetry channels unavailable.</div>';
    return;
  }

  const maxDist = ta[ta.length - 1].distance_m || 5891;
  const W = 820;
  const H = 410;
  const padL = 78;
  const padR = 16;
  const plotW = W - padL - padR;

  const panels = [
    { label: 'SPEED', unit: 'km/h', top: 12, h: 60, min: 60, max: 350, key: 'speed_kph' },
    { label: 'THROTTLE', unit: '%', top: 80, h: 50, min: 0, max: 105, key: 'throttle_pct' },
    { label: 'BRAKE', unit: 'on / off', top: 138, h: 40, min: -0.1, max: 1.1, key: 'brake_on', step: true },
    { label: 'GEAR', unit: 'selected', top: 186, h: 48, min: 1, max: 8.5, key: 'gear', step: true },
    { label: 'DRS', unit: 'open / closed', top: 242, h: 40, min: -0.1, max: 1.1, key: 'drs_open', step: true },
    { label: 'TIME DELTA', unit: 's', top: 290, h: 68, min: -0.5, max: 0.5, key: 'delta_s', isDelta: true },
  ];

  const xOf = (d) => padL + (d / maxDist) * plotW;

  const buildPath = (arr, p) => {
    const safeArr = Array.isArray(arr) ? arr : [];
    return safeArr.map((pt, i) => {
      const x = xOf(pt.distance_m).toFixed(1);
      const val = Math.max(p.min, Math.min(p.max, pt[p.key]));
      const y = (p.top + p.h - ((val - p.min) / (p.max - p.min)) * p.h).toFixed(1);
      if (i === 0) return `M${x},${y}`;
      if (p.step) {
        const prevVal = Math.max(p.min, Math.min(p.max, safeArr[i - 1][p.key]));
        const prevY = (p.top + p.h - ((prevVal - p.min) / (p.max - p.min)) * p.h).toFixed(1);
        return `L${x},${prevY} L${x},${y}`;
      }
      return `L${x},${y}`;
    }).join(' ');
  };

  const panelsSvg = panels.map((p) => {
    const bg = `<rect x="${padL}" y="${p.top}" width="${plotW}" height="${p.h}" fill="#f7f5ef" stroke="rgba(20,21,23,0.07)" />`;
    const lbl = `
      <text x="8" y="${p.top + 18}" fill="#57534e" font-family="JetBrains Mono" font-size="10.5" font-weight="600">${p.label}</text>
      <text x="8" y="${p.top + 32}" fill="#8a857b" font-family="JetBrains Mono" font-size="9.5">${p.unit}</text>
    `;
    if (p.isDelta) {
      const zeroY = p.top + p.h / 2;
      return `
        ${bg}${lbl}
        <line x1="${padL}" y1="${zeroY}" x2="${W - padR}" y2="${zeroY}" stroke="rgba(20,21,23,0.16)" />
        <path d="${buildPath(delta, p)}" fill="none" stroke="#d92d20" stroke-width="2" />
      `;
    }
    return `
      ${bg}${lbl}
      <path d="${buildPath(tb, p)}" fill="none" stroke="${colorB}" stroke-width="1.6" />
      <path d="${buildPath(ta, p)}" fill="none" stroke="${colorA}" stroke-width="1.8" />
    `;
  }).join('');

  const distTicks = [0, 0.2, 0.4, 0.6, 0.8, 1].map((f) => {
    const d = Math.round(f * maxDist);
    const x = xOf(d);
    return `<text x="${x}" y="${H - 12}" text-anchor="middle" fill="#8a857b" font-family="JetBrains Mono" font-size="10.5">${d.toLocaleString()} m</text>`;
  }).join('');

  const initIdx = Math.floor(ta.length * 0.56);
  const initX = xOf(ta[initIdx].distance_m);

  container.innerHTML = `
    <div style="background:#faf9f5; border:1px solid var(--border-hairline); border-radius:12px; padding:8px;">
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block; cursor:crosshair;" id="telem-svg">
        ${panelsSvg}
        ${distTicks}
        <line id="telem-cursor" x1="${initX}" y1="10" x2="${initX}" y2="365" stroke="#141517" stroke-width="1.4" stroke-dasharray="4 4" />
      </svg>
    </div>
  `;

  const svg = container.querySelector('#telem-svg');
  const cursor = container.querySelector('#telem-cursor');

  if (onCursorMove) {
    onCursorMove(ta[initIdx], tb[initIdx], delta[initIdx]);
  }

  svg.addEventListener('mousemove', (e) => {
    const rect = svg.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const clamped = Math.max(padL, Math.min(W - padR, relX));
    cursor.setAttribute('x1', clamped);
    cursor.setAttribute('x2', clamped);

    const frac = (clamped - padL) / plotW;
    const idx = Math.max(0, Math.min(ta.length - 1, Math.round(frac * (ta.length - 1))));
    if (onCursorMove) {
      onCursorMove(ta[idx], tb[idx], delta[idx]);
    }
  });
}

export function renderDegradationChart(container, degradation = {}) {
  const scatter = degradation?.scatter || {};
  const curves = degradation?.curves || {};
  const pit_window = degradation?.pit_window || { start: 17, end: 21 };
  const W = 740;
  const H = 274;
  const pad = { l: 48, r: 20, t: 18, b: 46 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;

  const xOf = (age) => pad.l + (age / 30) * plotW;
  const yOf = (loss) => pad.t + plotH - (Math.min(3.2, loss) / 3.2) * plotH;

  const yGrid = [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0].map((v) => {
    const y = yOf(v);
    return `
      <line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="rgba(20,21,23,0.06)" />
      <text x="${pad.l - 8}" y="${y + 4}" text-anchor="end" fill="#8a857b" font-family="JetBrains Mono" font-size="10.5">+${v.toFixed(1)}</text>
    `;
  }).join('');

  const xGrid = [0, 5, 10, 15, 20, 25, 30].map((age) => {
    const x = xOf(age);
    return `
      <line x1="${x}" y1="${pad.t}" x2="${x}" y2="${H - pad.b}" stroke="rgba(20,21,23,0.05)" />
      <text x="${x}" y="${H - 22}" text-anchor="middle" fill="#8a857b" font-family="JetBrains Mono" font-size="10.5">${age}</text>
    `;
  }).join('');

  const pwX1 = xOf(pit_window.start);
  const pwX2 = xOf(pit_window.end);
  const pwMarkup = `
    <rect x="${pwX1}" y="${pad.t}" width="${pwX2 - pwX1}" height="${plotH}" fill="rgba(215, 245, 66, 0.22)" />
    <line x1="${pwX1}" y1="${pad.t}" x2="${pwX1}" y2="${H - pad.b}" stroke="#84a90c" stroke-dasharray="4 4" />
    <line x1="${pwX2}" y1="${pad.t}" x2="${pwX2}" y2="${H - pad.b}" stroke="#84a90c" stroke-dasharray="4 4" />
    <text x="${(pwX1 + pwX2) / 2}" y="${pad.t + 14}" text-anchor="middle" fill="#3f6212" font-family="JetBrains Mono" font-size="10" font-weight="600">PIT WINDOW</text>
  `;

  const curvesMarkup = Object.entries(curves || {}).map(([comp, pts]) => {
    const safePts = Array.isArray(pts) ? pts : [];
    const safeDots = Array.isArray(scatter[comp]) ? scatter[comp] : [];
    const color = comp === 'Hard' ? '#57534e' : (COMPOUND_COLORS[comp] || '#141517');
    const dAttr = safePts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.tyre_age).toFixed(1)},${yOf(p.loss_s).toFixed(1)}`).join(' ');
    const dots = safeDots.map((p) =>
      `<circle cx="${xOf(p.tyre_age).toFixed(1)}" cy="${yOf(p.loss_s).toFixed(1)}" r="2.8" fill="${color}" opacity="0.7" />`
    ).join('');
    return `${dots}<path d="${dAttr}" fill="none" stroke="${color}" stroke-width="2.4" />`;
  }).join('');

  container.innerHTML = `
    <div style="background:#faf9f5; border:1px solid var(--border-hairline); border-radius:12px; padding:8px;">
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
        ${yGrid}${xGrid}${pwMarkup}${curvesMarkup}
        <text x="${W / 2}" y="${H - 5}" text-anchor="middle" fill="#8a857b" font-family="JetBrains Mono" font-size="9.5" letter-spacing="1">TYRE AGE (LAPS)</text>
      </svg>
    </div>
  `;
}

export function renderStintTimeline(container, timeline = [], totalLaps = 50, proposedLap = 30) {
  const safeTimeline = Array.isArray(timeline) ? timeline : [];
  const rows = safeTimeline.map((row) => {
    const stints = Array.isArray(row.stints) ? row.stints : [];
    const bars = stints.map((s, idx) => {
      const leftPct = ((s.start_lap - 1) / totalLaps) * 100;
      const widthPct = ((s.end_lap - s.start_lap + 1) / totalLaps) * 100;
      const lapCount = s.end_lap - s.start_lap + 1;
      const bg = COMPOUND_COLORS[s.compound] || '#9ca3af';
      const isHard = s.compound === 'Hard';
      const txtColor = isHard || s.compound === 'Medium' ? '#141517' : '#ffffff';
      const borderStyle = isHard ? 'border:1px solid #d2cdc0;' : '';

      const pitBadge = idx > 0
        ? `<div style="position:absolute; left:${leftPct}%; transform:translateX(-50%); top:1px; width:20px; height:20px; border-radius:5px; background:#141517; color:#ffffff; font-family:var(--font-mono); font-size:9.5px; font-weight:700; display:grid; place-items:center; z-index:4; border:1px solid #ffffff;">${s.start_lap}</div>`
        : '';

      return `
        <div title="${row.driver} · ${s.compound} (L${s.start_lap}-L${s.end_lap}, ${lapCount} laps)"
             style="position:absolute; left:${leftPct}%; width:calc(${widthPct}% - 2px); height:22px; border-radius:5px; background:${bg}; ${borderStyle} color:${txtColor}; font-family:var(--font-mono); font-size:10.5px; font-weight:700; display:grid; place-items:center;">
          ${lapCount}
        </div>
        ${pitBadge}
      `;
    }).join('');

    return `
      <div style="display:grid; grid-template-columns:56px 1fr; align-items:center; gap:12px; margin-bottom:10px;">
        <span class="mono" style="font-size:12px; font-weight:700; color:${row.color || '#141517'}">${row.driver}</span>
        <div style="position:relative; height:22px; background:#f2efe6; border-radius:5px;">
          ${bars}
        </div>
      </div>
    `;
  }).join('');

  const propPct = ((proposedLap - 0.5) / totalLaps) * 100;

  container.innerHTML = `
    <div style="overflow-x:auto; -webkit-overflow-scrolling:touch;">
      <div style="position:relative; padding-top:22px; min-width:560px;">
        <div style="position:absolute; top:0; bottom:24px; left:calc(68px + (100% - 68px) * ${propPct / 100}); border-left:2px dashed #d92d20; pointer-events:none; z-index:6;">
          <span class="mono" style="position:absolute; top:-2px; left:-36px; font-size:10px; font-weight:700; color:#d92d20; background:var(--bg-card); padding:0 4px; white-space:nowrap;">PROPOSED L${proposedLap}</span>
        </div>
        ${rows}
        <div style="display:flex; justify-content:space-between; padding-left:68px; margin-top:6px;" class="mono">
          <span style="font-size:10.5px;color:var(--ink-muted)">0</span>
          <span style="font-size:10.5px;color:var(--ink-muted)">${Math.round(totalLaps * 0.25)}</span>
          <span style="font-size:10.5px;color:var(--ink-muted)">${Math.round(totalLaps * 0.5)}</span>
          <span style="font-size:10.5px;color:var(--ink-muted)">${Math.round(totalLaps * 0.75)}</span>
          <span style="font-size:10.5px;color:var(--ink-muted)">${totalLaps}</span>
        </div>
      </div>
    </div>
  `;
}
