/** Interactive SVG/Canvas charts for APEX Strategy Engine */

const DRIVER_COLORS = {
  HAM: '#00d4b8',
  NOR: '#ff8a1f',
  VER: '#5e9eff',
  PIA: '#f59e0b',
  SAI: '#ef4444',
  LEC: '#dc2626',
  RUS: '#2dd4bf',
  ALO: '#10b981',
};

const COMPOUND_COLORS = {
  Soft: '#ef4444',
  Medium: '#eab308',
  Hard: '#e5e7eb',
  Intermediate: '#22c55e',
  Wet: '#3b82f6',
};

export function renderGapTraceChart(container, gapTraces, totalLaps, rainPhase) {
  const W = 760;
  const H = 270;
  const pad = { l: 46, r: 20, t: 18, b: 32 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;

  const drivers = Object.keys(gapTraces);
  const maxGap = Math.max(
    20,
    ...drivers.flatMap((d) => gapTraces[d].map((p) => p.gap_s))
  );
  const yMax = Math.ceil(maxGap / 5) * 5;

  const xOf = (lap) => pad.l + ((lap - 1) / Math.max(1, totalLaps - 1)) * plotW;
  const yOf = (gap) => pad.t + (gap / yMax) * plotH;

  // Grid lines
  const yTicks = [0, 5, 10, 15, 20].filter((v) => v <= yMax);
  const yGrid = yTicks.map((v) => {
    const y = yOf(v);
    return `
      <line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="rgba(255,255,255,0.06)" />
      <text x="${pad.l - 10}" y="${y + 4}" text-anchor="end" fill="#6b7280" font-family="JetBrains Mono" font-size="11">${v === 0 ? '0' : '+' + v}</text>
    `;
  }).join('');

  const xTicks = [1, 10, 20, 30, 40, totalLaps].filter((v, i, a) => v <= totalLaps && a.indexOf(v) === i);
  const xGrid = xTicks.map((lap) => {
    const x = xOf(lap);
    return `
      <line x1="${x}" y1="${pad.t}" x2="${x}" y2="${H - pad.b}" stroke="rgba(255,255,255,0.05)" />
      <text x="${x}" y="${H - 10}" text-anchor="middle" fill="#6b7280" font-family="JetBrains Mono" font-size="11">${lap === totalLaps ? 'LAP ' + lap : lap}</text>
    `;
  }).join('');

  let rainMarkup = '';
  if (rainPhase && rainPhase.start && rainPhase.end) {
    const rx1 = xOf(rainPhase.start);
    const rx2 = xOf(rainPhase.end);
    rainMarkup = `
      <rect x="${rx1}" y="${pad.t}" width="${rx2 - rx1}" height="${plotH}" fill="rgba(234, 179, 8, 0.08)" />
      <text x="${(rx1 + rx2) / 2}" y="${H - pad.b - 10}" text-anchor="middle" fill="#ca8a04" font-family="JetBrains Mono" font-size="10" letter-spacing="1">RAIN PHASE</text>
      <line x1="${rx2}" y1="${pad.t}" x2="${rx2}" y2="${H - pad.b}" stroke="rgba(255,255,255,0.28)" stroke-dasharray="4 4" />
      <text x="${rx2 + 5}" y="${pad.t + 14}" fill="#9ca3af" font-family="JetBrains Mono" font-size="10">L${rainPhase.end}</text>
    `;
  }

  const linesMarkup = drivers.map((dcode) => {
    const pts = gapTraces[dcode];
    const dAttr = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.lap).toFixed(1)},${yOf(Math.min(yMax, p.gap_s)).toFixed(1)}`).join(' ');
    const color = DRIVER_COLORS[dcode] || '#e5e7eb';
    return `<path d="${dAttr}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" />`;
  }).join('');

  container.innerHTML = `
    <div class="chart-host" style="background:#0a0e14; border:1px solid var(--border-hairline); border-radius:10px; padding:8px;">
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" id="gap-svg">
        ${yGrid}
        ${xGrid}
        ${rainMarkup}
        ${linesMarkup}
        <line id="gap-cursor" x1="0" y1="${pad.t}" x2="0" y2="${H - pad.b}" stroke="rgba(226,255,77,0.5)" stroke-dasharray="3 3" style="display:none;" />
      </svg>
      <div class="chart-tooltip" id="gap-tooltip"></div>
    </div>
  `;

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

    const rowsHtml = drivers.map((d) => {
      const pt = gapTraces[d].find((p) => p.lap === lap);
      const val = pt ? (pt.gap_s === 0 ? 'LEADER' : `+${pt.gap_s.toFixed(3)}s`) : '-';
      return `<div><span style="color:${DRIVER_COLORS[d]}">● ${d}</span>: ${val}</div>`;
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

export function renderTelemetryStack(container, channels, driverA, driverB, onCursorMove) {
  const ta = channels.driver_a;
  const tb = channels.driver_b;
  const delta = channels.delta;
  if (!ta.length) return;

  const maxDist = ta[ta.length - 1].distance_m || 5891;
  const W = 820;
  const H = 430;
  const padL = 78;
  const padR = 16;
  const plotW = W - padL - padR;

  const panels = [
    { label: 'SPEED', unit: 'km/h', top: 12, h: 64, min: 60, max: 350, key: 'speed_kph' },
    { label: 'THROTTLE', unit: '%', top: 84, h: 54, min: 0, max: 105, key: 'throttle_pct' },
    { label: 'BRAKE', unit: 'on / off', top: 146, h: 42, min: -0.1, max: 1.1, key: 'brake_on', step: true },
    { label: 'GEAR', unit: 'selected', top: 196, h: 50, min: 1, max: 8.5, key: 'gear', step: true },
    { label: 'DRS', unit: 'open / closed', top: 254, h: 42, min: -0.1, max: 1.1, key: 'drs_open', step: true },
    { label: 'TIME DELTA', unit: 's', top: 304, h: 72, min: -0.5, max: 0.5, key: 'delta_s', isDelta: true },
  ];

  const xOf = (d) => padL + (d / maxDist) * plotW;

  const buildPath = (arr, p) => {
    return arr.map((pt, i) => {
      const x = xOf(pt.distance_m).toFixed(1);
      const val = Math.max(p.min, Math.min(p.max, pt[p.key]));
      const y = (p.top + p.h - ((val - p.min) / (p.max - p.min)) * p.h).toFixed(1);
      if (i === 0) return `M${x},${y}`;
      if (p.step) {
        const prevVal = Math.max(p.min, Math.min(p.max, arr[i - 1][p.key]));
        const prevY = (p.top + p.h - ((prevVal - p.min) / (p.max - p.min)) * p.h).toFixed(1);
        return `L${x},${prevY} L${x},${y}`;
      }
      return `L${x},${y}`;
    }).join(' ');
  };

  const panelsSvg = panels.map((p) => {
    const bg = `<rect x="${padL}" y="${p.top}" width="${plotW}" height="${p.h}" fill="#0c1018" stroke="rgba(255,255,255,0.05)" />`;
    const lbl = `
      <text x="8" y="${p.top + 18}" fill="#9ca3af" font-family="JetBrains Mono" font-size="10.5" font-weight="600">${p.label}</text>
      <text x="8" y="${p.top + 32}" fill="#6b7280" font-family="JetBrains Mono" font-size="9.5">${p.unit}</text>
    `;
    if (p.isDelta) {
      const zeroY = p.top + p.h / 2;
      return `
        ${bg}${lbl}
        <line x1="${padL}" y1="${zeroY}" x2="${W - padR}" y2="${zeroY}" stroke="rgba(255,255,255,0.12)" />
        <path d="${buildPath(delta, p)}" fill="none" stroke="#a855f7" stroke-width="2" />
      `;
    }
    return `
      ${bg}${lbl}
      <path d="${buildPath(tb, p)}" fill="none" stroke="#ff8a1f" stroke-width="1.6" />
      <path d="${buildPath(ta, p)}" fill="none" stroke="#00d4b8" stroke-width="1.8" />
    `;
  }).join('');

  const distTicks = [0, 0.2, 0.4, 0.6, 0.8, 1].map((f) => {
    const d = Math.round(f * maxDist);
    const x = xOf(d);
    return `<text x="${x}" y="${H - 12}" text-anchor="middle" fill="#6b7280" font-family="JetBrains Mono" font-size="10.5">${d.toLocaleString()} m</text>`;
  }).join('');

  const initIdx = Math.floor(ta.length * 0.56);
  const initX = xOf(ta[initIdx].distance_m);

  container.innerHTML = `
    <div style="background:#0a0d13; border:1px solid var(--border-hairline); border-radius:10px; padding:8px;">
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block; cursor:crosshair;" id="telem-svg">
        ${panelsSvg}
        ${distTicks}
        <line id="telem-cursor" x1="${initX}" y1="10" x2="${initX}" y2="380" stroke="#e5e7eb" stroke-width="1.3" stroke-dasharray="4 4" />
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

export function renderDegradationChart(container, degradation) {
  const { scatter, curves, pit_window } = degradation;
  const W = 740;
  const H = 260;
  const pad = { l: 48, r: 20, t: 18, b: 34 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;

  const xOf = (age) => pad.l + (age / 30) * plotW;
  const yOf = (loss) => pad.t + plotH - (Math.min(3.2, loss) / 3.2) * plotH;

  const yGrid = [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0].map((v) => {
    const y = yOf(v);
    return `
      <line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="rgba(255,255,255,0.06)" />
      <text x="${pad.l - 8}" y="${y + 4}" text-anchor="end" fill="#6b7280" font-family="JetBrains Mono" font-size="10.5">+${v.toFixed(1)}</text>
    `;
  }).join('');

  const xGrid = [0, 5, 10, 15, 20, 25, 30].map((age) => {
    const x = xOf(age);
    return `
      <line x1="${x}" y1="${pad.t}" x2="${x}" y2="${H - pad.b}" stroke="rgba(255,255,255,0.05)" />
      <text x="${x}" y="${H - 10}" text-anchor="middle" fill="#6b7280" font-family="JetBrains Mono" font-size="10.5">${age}</text>
    `;
  }).join('');

  const pwX1 = xOf(pit_window.start);
  const pwX2 = xOf(pit_window.end);
  const pwMarkup = `
    <rect x="${pwX1}" y="${pad.t}" width="${pwX2 - pwX1}" height="${plotH}" fill="rgba(226, 255, 77, 0.06)" />
    <line x1="${pwX1}" y1="${pad.t}" x2="${pwX1}" y2="${H - pad.b}" stroke="rgba(226, 255, 77, 0.35)" stroke-dasharray="4 4" />
    <line x1="${pwX2}" y1="${pad.t}" x2="${pwX2}" y2="${H - pad.b}" stroke="rgba(226, 255, 77, 0.35)" stroke-dasharray="4 4" />
    <text x="${(pwX1 + pwX2) / 2}" y="${pad.t + 14}" text-anchor="middle" fill="#a3b829" font-family="JetBrains Mono" font-size="10" letter-spacing="1">PIT WINDOW</text>
  `;

  const curvesMarkup = Object.entries(curves).map(([comp, pts]) => {
    const color = COMPOUND_COLORS[comp] || '#e5e7eb';
    const dAttr = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.tyre_age).toFixed(1)},${yOf(p.loss_s).toFixed(1)}`).join(' ');
    const dots = (scatter[comp] || []).map((p) =>
      `<circle cx="${xOf(p.tyre_age).toFixed(1)}" cy="${yOf(p.loss_s).toFixed(1)}" r="2.8" fill="${color}" opacity="0.75" />`
    ).join('');
    return `${dots}<path d="${dAttr}" fill="none" stroke="${color}" stroke-width="2.2" />`;
  }).join('');

  container.innerHTML = `
    <div style="background:#0a0d13; border:1px solid var(--border-hairline); border-radius:10px; padding:8px;">
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
        ${yGrid}${xGrid}${pwMarkup}${curvesMarkup}
        <text x="${W / 2}" y="${H - 10}" text-anchor="middle" fill="#6b7280" font-family="JetBrains Mono" font-size="9.5">TYRE AGE / LAPS</text>
      </svg>
    </div>
  `;
}

export function renderStintTimeline(container, timeline, totalLaps, proposedLap) {
  const rows = timeline.map((row) => {
    const bars = row.stints.map((s) => {
      const leftPct = ((s.start_lap - 1) / totalLaps) * 100;
      const widthPct = ((s.end_lap - s.start_lap + 1) / totalLaps) * 100;
      const bg = COMPOUND_COLORS[s.compound] || '#9ca3af';
      const txtColor = s.compound === 'Hard' || s.compound === 'Medium' ? '#0b0e14' : '#ffffff';
      const letter = s.compound[0].toUpperCase();
      return `
        <div title="${row.driver} · ${s.compound} (L${s.start_lap}-L${s.end_lap})"
             style="position:absolute; left:${leftPct}%; width:calc(${widthPct}% - 3px); height:20px; border-radius:4px; background:${bg}; color:${txtColor}; font-family:var(--font-mono); font-size:11px; font-weight:700; display:grid; place-items:center;">
          ${letter}
        </div>
      `;
    }).join('');

    return `
      <div style="display:grid; grid-template-columns:56px 1fr; align-items:center; gap:12px; margin-bottom:10px;">
        <span class="mono" style="font-size:12px; font-weight:600; color:${DRIVER_COLORS[row.driver] || '#e5e7eb'}">${row.driver}</span>
        <div style="position:relative; height:20px; background:rgba(255,255,255,0.03); border-radius:4px;">
          ${bars}
        </div>
      </div>
    `;
  }).join('');

  const propPct = ((proposedLap - 0.5) / totalLaps) * 100;

  container.innerHTML = `
    <div style="position:relative; padding-top:20px;">
      <div style="position:absolute; top:0; bottom:24px; left:calc(68px + (100% - 68px) * ${propPct / 100}); border-left:1.5px dashed var(--accent-volt); pointer-events:none; z-index:5;">
        <span class="mono" style="position:absolute; top:-2px; left:-36px; font-size:10px; color:var(--accent-volt); white-space:nowrap;">PROPOSED L${proposedLap}</span>
      </div>
      ${rows}
      <div style="display:flex; justify-content:space-between; padding-left:68px; margin-top:6px;" class="mono">
        <span style="font-size:10.5px;color:var(--text-muted)">0</span>
        <span style="font-size:10.5px;color:var(--text-muted)">${Math.round(totalLaps * 0.25)}</span>
        <span style="font-size:10.5px;color:var(--text-muted)">${Math.round(totalLaps * 0.5)}</span>
        <span style="font-size:10.5px;color:var(--text-muted)">${Math.round(totalLaps * 0.75)}</span>
        <span style="font-size:10.5px;color:var(--text-muted)">${totalLaps}</span>
      </div>
    </div>
  `;
}
