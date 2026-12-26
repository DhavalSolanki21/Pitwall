import { api } from '../api.js?v=20261228';
import { renderHeroBand, renderPaddockBanner } from '../hero.js?v=20261229';

export async function renderRaceControl(root, state, switchView) {
  const [overview, rcData] = await Promise.all([
    api.getOverview(state.sessionId, state.driverA, state.driverB),
    api.getRaceControl(state.sessionId),
  ]);

  const events = rcData.events || [];
  let activeCategory = 'ALL';
  let searchTerm = '';

  const counts = {
    ALL: events.length,
    FLAG: events.filter((e) => e.category === 'FLAG').length,
    TRACK_LIMITS: events.filter((e) => e.category === 'TRACK_LIMITS').length,
    PENALTY: events.filter((e) => e.category === 'PENALTY').length,
    WEATHER: events.filter((e) => e.category === 'WEATHER').length,
    PIT: events.filter((e) => e.category === 'PIT').length,
  };

  root.innerHTML = `
    <div class="view-animate">
      ${renderHeroBand(overview, 'Complete FIA Race Control feed: flags, Safety Car / VSC, track limits, penalties, and weather.')}

      <div class="section-bar">
        <span><span class="section-bar-num">05</span> &nbsp;/&nbsp; FIA RACE CONTROL LOG</span>
        <span>${overview.circuit.short_name} &nbsp;/&nbsp; ${events.length} OFFICIAL MESSAGES</span>
      </div>

      <div class="grid-4">
        <div class="kpi-card">
          <div class="kpi-label">TOTAL MESSAGES</div>
          <div class="kpi-value">${counts.ALL}</div>
          <div class="kpi-meta">Lap 1 to Chequered Flag</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">FLAGS / VSC / SC</div>
          <div class="kpi-value" style="color:var(--driver-b)">${counts.FLAG}</div>
          <div class="kpi-meta">Track status &amp; neutralisations</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">TRACK LIMITS</div>
          <div class="kpi-value">${counts.TRACK_LIMITS}</div>
          <div class="kpi-meta">Deleted laps &amp; warnings</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">STEWARD PENALTIES</div>
          <div class="kpi-value" style="color:var(--accent-crimson)">${counts.PENALTY}</div>
          <div class="kpi-meta">Investigations &amp; time penalties</div>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="card-head" style="flex-wrap:wrap;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;" id="rc-filter-pills">
            ${['ALL', 'FLAG', 'TRACK_LIMITS', 'PENALTY', 'WEATHER', 'PIT'].map((cat) => `
              <button class="driver-pill-btn ${cat === 'ALL' ? 'active' : ''}" data-cat="${cat}">
                ${cat.replace('_', ' ')} (${counts[cat] || 0})
              </button>
            `).join('')}
          </div>
          <input id="rc-search" type="search" placeholder="Filter by driver or keyword..."
                 style="padding:6px 12px; border:1px solid var(--border-subtle); border-radius:999px; font-size:12px; outline:none; width:100%; max-width:260px; min-width:0;" />
        </div>

        <div class="scroll-table-wrap" style="max-height:480px;">
          <table class="data-table">
            <thead>
              <tr><th>LAP</th><th>FLAG / TYPE</th><th>CATEGORY</th><th>DRIVER</th><th>TITLE</th><th>OFFICIAL MESSAGE</th></tr>
            </thead>
            <tbody id="rc-tbody"></tbody>
          </table>
        </div>
      </div>

      ${renderPaddockBanner('05', 'Safety cars, track-limit strikes, and late penalties reshape race strategy in real time.', 'Query SQL warehouse', 'sql')}
    </div>
  `;

  const tbody = document.getElementById('rc-tbody');
  const renderRows = () => {
    const filtered = events.filter((ev) => {
      const catOk = activeCategory === 'ALL' || ev.category === activeCategory;
      const q = searchTerm.trim().toLowerCase();
      const qOk = !q || ev.title.toLowerCase().includes(q) || ev.description.toLowerCase().includes(q) || (ev.driver || '').toLowerCase().includes(q);
      return catOk && qOk;
    });

    tbody.innerHTML = filtered.length
      ? filtered.map((ev) => `
          <tr>
            <td class="mono" style="font-weight:700;color:var(--accent-crimson);">L${String(ev.lap).padStart(2, '0')}</td>
            <td><span class="rc-badge rc-${ev.flag_type}">${ev.flag_type}</span></td>
            <td class="mono" style="font-size:11px;color:var(--ink-secondary);">${ev.category}</td>
            <td class="mono" style="font-weight:700;">${ev.driver || 'ALL'}</td>
            <td style="font-weight:600;">${ev.title}</td>
            <td style="color:var(--ink-secondary);">${ev.description}</td>
          </tr>
        `).join('')
      : '<tr><td colspan="6" class="mono" style="text-align:center;color:var(--ink-muted);padding:18px;">No matching Race Control events.</td></tr>';
  };

  renderRows();

  document.querySelectorAll('#rc-filter-pills [data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      document.querySelectorAll('#rc-filter-pills [data-cat]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderRows();
    });
  });

  document.getElementById('rc-search').addEventListener('input', (e) => {
    searchTerm = e.target.value;
    renderRows();
  });

  root.querySelector('[data-banner-nav]')?.addEventListener('click', (e) => switchView(e.currentTarget.dataset.bannerNav));
}
