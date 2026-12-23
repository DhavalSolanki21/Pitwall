/** Interactive SVG Circuit Track Map with micro-sector dominance coloring */

export function renderCircuitSvg(container, opts) {
  const {
    points,
    microSectors,
    corners = [],
    driverA,
    driverB,
    circuitShort = '',
    showCorners = false,
    height = 310,
    onHoverSector = null,
  } = opts;

  if (!points || points.length === 0) {
    container.innerHTML = '<div class="mono" style="color:var(--text-muted)">No circuit geometry</div>';
    return;
  }

  const maxDist = points[points.length - 1].dist_m || 5891;
  const colorA = '#00d4b8';
  const colorB = '#ff8a1f';

  // Build SVG path segments per micro-sector
  const segmentPaths = microSectors.map((ms) => {
    const segPts = points.filter((p) => p.dist_m >= ms.start_dist_m && p.dist_m <= ms.end_dist_m + 40);
    if (segPts.length < 2) return '';
    const d = segPts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
    const stroke = ms.faster_driver === driverA ? colorA : colorB;
    return `
      <path
        class="track-seg"
        data-seg="${ms.segment_idx}"
        d="${d}"
        fill="none"
        stroke="${stroke}"
        stroke-width="11"
        stroke-linecap="round"
        stroke-linejoin="round"
        style="cursor:pointer; transition: stroke-width 150ms ease, opacity 150ms ease;"
      />
    `;
  }).join('');

  // Full base outline underneath
  const fullD = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + ' Z';
  const sf = points[0];

  // Corner labels (only when showCorners is true)
  const cornerLabels = showCorners
    ? corners.slice(0, 6).map((c) => {
        const idx = Math.min(points.length - 1, Math.round((c.distance_m / maxDist) * points.length));
        const pt = points[idx];
        return `
          <g transform="translate(${pt.x}, ${pt.y})">
            <circle r="4.5" fill="#0b0e14" stroke="#e2ff4d" stroke-width="2" />
            <text x="10" y="-8" fill="#d1d5db" font-family="JetBrains Mono, monospace" font-size="14" font-weight="600">${c.name.toUpperCase()}</text>
          </g>
        `;
      }).join('')
    : '';

  container.innerHTML = `
    <div style="position:relative; background:#090d13; border:1px solid var(--border-hairline); border-radius:10px; overflow:hidden;">
      <svg viewBox="60 40 880 520" style="width:100%; height:${height}px; display:block;">
        <defs>
          <pattern id="grid-${circuitShort}" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.035)" stroke-width="1"/>
          </pattern>
        </defs>
        <rect x="0" y="0" width="1000" height="600" fill="url(#grid-${circuitShort})" />
        <text x="90" y="75" fill="#6b7280" font-family="JetBrains Mono, monospace" font-size="15" letter-spacing="2">${circuitShort} ${showCorners ? ' / SCHEMATIC' : ''}</text>
        ${showCorners ? '<text x="860" y="75" fill="#6b7280" font-family="JetBrains Mono, monospace" font-size="14">N ↑</text>' : ''}

        <path d="${fullD}" fill="none" stroke="#1b2230" stroke-width="15" stroke-linejoin="round" />
        ${segmentPaths}
        ${cornerLabels}

        <circle cx="${sf.x}" cy="${sf.y}" r="8" fill="#ffffff" stroke="#0b0e14" stroke-width="2.5" />
        <text x="${sf.x + 14}" y="${sf.y + 5}" fill="#e5e7eb" font-family="JetBrains Mono, monospace" font-size="14" font-weight="700">S/F</text>
      </svg>
      <div class="chart-tooltip" id="track-tooltip"></div>
    </div>
  `;

  const tooltip = container.querySelector('#track-tooltip');
  container.querySelectorAll('.track-seg').forEach((el) => {
    const segIdx = Number(el.dataset.seg);
    const ms = microSectors.find((m) => m.segment_idx === segIdx);
    el.addEventListener('mouseenter', (e) => {
      el.setAttribute('stroke-width', '15');
      if (ms && tooltip) {
        tooltip.style.display = 'block';
        tooltip.innerHTML = `<div style="color:var(--accent-volt)">${ms.name}</div><div>Faster: <b>${ms.faster_driver}</b> (-${ms.delta_s.toFixed(3)} s)</div>`;
      }
      if (onHoverSector) onHoverSector(segIdx);
    });
    el.addEventListener('mousemove', (e) => {
      if (!tooltip) return;
      const rect = container.getBoundingClientRect();
      tooltip.style.left = `${Math.min(rect.width - 170, e.clientX - rect.left + 12)}px`;
      tooltip.style.top = `${Math.max(8, e.clientY - rect.top - 36)}px`;
    });
    el.addEventListener('mouseleave', () => {
      el.setAttribute('stroke-width', '11');
      if (tooltip) tooltip.style.display = 'none';
      if (onHoverSector) onHoverSector(null);
    });
  });
}
