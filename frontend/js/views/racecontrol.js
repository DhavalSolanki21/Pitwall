import { api } from '../api.js';
import { renderHeroBand, renderPaddockBanner } from '../hero.js';

const CATEGORIES = ['ALL', 'FLAG', 'SAFETY', 'WEATHER', 'STRATEGY', 'STEWARDS'];

const BADGE_COLORS = {
  FLAG: '#141517',
  SAFETY: '#eab308',
  WEATHER: '#0ea5e9',
  STRATEGY: '#0d9488',
  STEWARDS: '#d92d20',
};

export async function renderRaceControl(root, state, switchView) {
  const [overview, rcData] = await Promise.all([
    api.getOverview(state.sessionId, state.driverA, state.driverB),
    api.getRaceControl(state.sessionId),
  ]);

  let activeCat = 'ALL';

  const renderEvents = () => {
    const list = activeCat === 'ALL' ? rcData.events : rcData.events.filter((e) => e.category === activeCat);
    const host = document.getElementById('rc-full-list');
    if (!host) return;
    host.innerHTML = list.map((ev) => {
      const badgeColor = BADGE_COLORS[ev.category] || '#57534e';
      return `
        <div style="display:grid; grid-template-columns:72px 110px 1fr; gap:14px; align-items:center; padding:12px 14px; border-bottom:1px solid #f0ede5;">
          <div class="mono" style="font-size:12px; font-weight:700; color:var(--accent-crimson);">LAP ${ev.lap}</div>
          <div>
            <span class="mono" style="font-size:10px; font-weight:700; padding:3px 9px; border-radius:999px; background:${badgeColor}; color:#ffffff;">${ev.category}</span>
          </div>
          <div>
            <div style="font-size:13px; font-weight:700; color:var(--ink-primary);">${ev.title}</div>
            <div style="font-size:12.5px; color:var(--ink-secondary);">${ev.description}</div>
          </div>
        </div>
      `;
    }).join('');
  };

  root.innerHTML = `
    <div class="view-animate">
      ${renderHeroBand(overview, 'Complete FIA race control log, safety car periods, track limits, and strategy directives.')}

      <div class="section-bar">
        <span><span class="section-bar-num">05</span> &nbsp;/&nbsp; FIA RACE CONTROL LOG</span>
        <span>${overview.circuit.short_name} &nbsp;/&nbsp; ${rcData.events.length} MESSAGES</span>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="card-head">
          <div>
            <h2 class="card-title">Full race control timeline</h2>
            <p class="card-sub">Filter official messages by category</p>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${CATEGORIES.map((c) => `<button class="filter-pill ${c === 'ALL' ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('')}
          </div>
        </div>
        <div id="rc-full-list" class="scroll-box"></div>
      </div>

      ${renderPaddockBanner('05', 'Every safety car and track-limits warning reshapes the pit window in real time.', 'Back to race overview', 'overview')}
    </div>
  `;

  renderEvents();

  root.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat;
      root.querySelectorAll('[data-cat]').forEach((b) => b.classList.toggle('active', b.dataset.cat === activeCat));
      renderEvents();
    });
  });

  root.querySelector('[data-banner-nav]')?.addEventListener('click', (e) => switchView(e.currentTarget.dataset.bannerNav));
}
