/** Interactive SVG Circuit Track Map with exact PNG-traced loops and 25 micro-sectors */

export function renderCircuitSvg(container, opts = {}) {
  const {
    points: rawPoints = [],
    microSectors: rawMicroSectors = [],
    corners: rawCorners = [],
    driverA,
    driverB,
    colorA = '#0d9488',
    colorB = '#ea580c',
    circuitShort = '',
    showCorners = false,
    height = 320,
    onHoverSector = null,
  } = opts;
  const points = Array.isArray(rawPoints) ? rawPoints : [];
  const microSectors = Array.isArray(rawMicroSectors) ? rawMicroSectors : [];
  const corners = Array.isArray(rawCorners) ? rawCorners : [];

  if (!points || points.length === 0) {
    container.innerHTML = '<div class="mono" style="color:var(--ink-muted)">No circuit geometry</div>';
    return;
  }

  // Ensure distinct colors if Driver A and Driver B are teammates
  const strokeA = colorA;
  const strokeB = colorA.toLowerCase() === colorB.toLowerCase() ? '#141517' : colorB;
  const maxDist = points[points.length - 1].dist_m || 5891;

  const segmentPaths = microSectors.map((ms) => {
    const segPts = points.filter((p) => p.dist_m >= ms.start_dist_m - 30 && p.dist_m <= ms.end_dist_m + 35);
    if (segPts.length < 2) return '';
    const d = segPts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
    const stroke = ms.faster_driver === driverA ? strokeA : strokeB;
    return `
      <path
        class="track-seg"
        data-seg="${ms.segment_idx}"
        d="${d}"
        fill="none"
        stroke="${stroke}"
        stroke-width="10"
        stroke-linecap="round"
        stroke-linejoin="round"
        style="cursor:pointer; transition: stroke-width 140ms ease;"
      />
    `;
  }).join('');

  const fullD = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + ' Z';
  const sf = points[0];

  const cornerLabels = showCorners
    ? corners.slice(0, 6).map((c) => {
        const idx = Math.min(points.length - 1, Math.round((c.distance_m / maxDist) * points.length));
        const pt = points[idx];
        return `
          <g transform="translate(${pt.x}, ${pt.y})">
            <circle r="4.5" fill="#ffffff" stroke="#141517" stroke-width="2" />
            <text x="9" y="-7" fill="#141517" font-family="JetBrains Mono, monospace" font-size="13" font-weight="600">${c.name.toUpperCase()}</text>
          </g>
        `;
      }).join('')
    : '';

  const safeId = String(circuitShort || 'track').replace(/[^a-zA-Z0-9_-]/g, '_');

  container.innerHTML = `
    <div style="position:relative; background:var(--bg-parchment); border:1px solid var(--border-hairline); border-radius:12px; overflow:hidden;">
      <svg viewBox="60 30 880 540" style="width:100%; height:${height}px; display:block;">
        <defs>
          <pattern id="paddock-grid-${safeId}" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(20,21,23,0.05)" stroke-width="1"/>
          </pattern>
        </defs>
        <rect x="0" y="0" width="1000" height="600" fill="url(#paddock-grid-${safeId})" />
        <text x="84" y="66" fill="#8a857b" font-family="JetBrains Mono, monospace" font-size="14" letter-spacing="2">${circuitShort} ${showCorners ? ' / 25 MICRO-SECTORS' : ''}</text>
        ${showCorners ? '<text x="865" y="66" fill="#8a857b" font-family="JetBrains Mono, monospace" font-size="14">N ↑</text>' : ''}

        <path d="${fullD}" fill="none" stroke="#d5cfc0" stroke-width="15" stroke-linejoin="round" />
        ${segmentPaths}
        ${cornerLabels}

        <circle cx="${sf.x}" cy="${sf.y}" r="8" fill="#d92d20" stroke="#ffffff" stroke-width="2.5" />
        <text x="${sf.x + 12}" y="${sf.y + 5}" fill="#d92d20" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700">S/F</text>
      </svg>
      <div class="chart-tooltip" id="track-tooltip"></div>
    </div>
  `;

  const tooltip = container.querySelector('#track-tooltip');
  container.querySelectorAll('.track-seg').forEach((el) => {
    const segIdx = Number(el.dataset.seg);
    const ms = microSectors.find((m) => m.segment_idx === segIdx);
    el.addEventListener('mouseenter', () => {
      el.setAttribute('stroke-width', '14');
      if (ms && tooltip) {
        tooltip.style.display = 'block';
        tooltip.innerHTML = `<div style="color:var(--accent-volt)">#${ms.segment_idx} · ${ms.name}</div><div>Faster: <b>${ms.faster_driver}</b> (-${ms.delta_s.toFixed(3)} s)</div>`;
      }
      if (onHoverSector) onHoverSector(segIdx);
    });
    el.addEventListener('mousemove', (e) => {
      if (!tooltip) return;
      const rect = container.getBoundingClientRect();
      tooltip.style.left = `${Math.min(rect.width - 190, e.clientX - rect.left + 12)}px`;
      tooltip.style.top = `${Math.max(8, e.clientY - rect.top - 36)}px`;
    });
    el.addEventListener('mouseleave', () => {
      el.setAttribute('stroke-width', '10');
      if (tooltip) tooltip.style.display = 'none';
      if (onHoverSector) onHoverSector(null);
    });
  });
}
