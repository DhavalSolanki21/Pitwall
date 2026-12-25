import { api } from '../api.js';
import { renderHeroBand, renderPaddockBanner } from '../hero.js';

function openSqlExplainerModal() {
  const existing = document.getElementById('sql-explainer-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'sql-explainer-modal';
  modal.className = 'modal-backdrop';
  modal.innerHTML = `
    <div class="modal-card">
      <div class="card-eyebrow">DATA ENGINEERING WORKSPACE</div>
      <h2 class="card-title" style="font-size:22px; margin-bottom:10px;">What does SQL Insights do?</h2>
      <p style="font-size:13.5px; color:var(--ink-secondary); margin:0 0 12px;">
        <strong>SQL Insights</strong> connects directly to our live <strong>DuckDB / PostgreSQL</strong> timing warehouse, allowing you to inspect the raw race engineering data powering every chart on this platform.
      </p>
      <div style="background:#faf9f5; border:1px solid var(--border-hairline); border-radius:10px; padding:12px 14px; margin-bottom:14px; font-size:12.5px;">
        <div style="margin-bottom:6px;"><strong>1. 6 Curated Strategy Queries:</strong> Click any query in the library (<em>Sector dominance</em>, <em>Pit-lane transit</em>, <em>Stint pace</em>, <em>Rolling degradation</em>, <em>Undercut outcomes</em>) to see real window functions (<code class="mono">ROW_NUMBER</code>, <code class="mono">LEAD/LAG</code>, <code class="mono">PERCENTILE_CONT</code>).</div>
        <div style="margin-bottom:6px;"><strong>2. Live Read-Only Execution:</strong> Edit any SQL or write your own <code class="mono">SELECT</code> / <code class="mono">WITH</code> query against <code class="mono">laps</code>, <code class="mono">session_drivers</code>, <code class="mono">telemetry_samples</code>, and <code class="mono">race_control_events</code>.</div>
        <div><strong>3. Instant CSV Export:</strong> Download any query result table straight to CSV.</div>
      </div>
      <div style="display:flex; justify-content:flex-end;">
        <button class="btn-volt" id="btn-close-sql-modal">Got it, start querying →</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.querySelector('#btn-close-sql-modal').addEventListener('click', () => modal.remove());
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
}

export async function renderSqlInsights(root, state, switchView) {
  const [overview, { queries }] = await Promise.all([
    api.getOverview(state.sessionId, state.driverA, state.driverB),
    api.getSqlLibrary(),
  ]);

  let activeQuery = queries[0];

  root.innerHTML = `
    <div class="view-animate">
      ${renderHeroBand(overview, 'Inspect and query the DuckDB analytical timing warehouse with PostgreSQL-compatible SQL.')}

      <div class="section-bar">
        <span><span class="section-bar-num">06</span> &nbsp;/&nbsp; SQL INSIGHTS &amp; DATA EXPLORER</span>
        <button class="btn-ghost" id="btn-open-sql-help" style="padding:4px 12px;">? How SQL Insights works</button>
      </div>

      <div class="grid-split-wide">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title" id="sql-title">${activeQuery.title}</h2>
              <p class="card-sub" id="sql-meta">${activeQuery.filename} / ${activeQuery.dialect}</p>
            </div>
            <button class="btn-volt" id="btn-run-sql">Run preview →</button>
          </div>
          <textarea class="sql-editor" id="sql-editor" spellcheck="false">${activeQuery.sql}</textarea>
          <div id="sql-status" class="mono" style="margin-top:8px;font-size:11px;color:var(--ink-muted);"></div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Query library</h2>
              <p class="card-sub">Six analyses in the strategy pack</p>
            </div>
          </div>
          <div id="query-library-list">
            ${queries.map((q, idx) => `
              <button class="query-lib-item ${idx === 0 ? 'active' : ''}" data-qid="${q.id}">
                <span><span class="mono" style="opacity:0.6;margin-right:10px;">${q.num}</span>${q.title}</span>
                <span class="query-badge">${q.badge}</span>
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="card-head">
          <div>
            <h2 class="card-title">Result preview</h2>
            <p class="card-sub" id="sql-result-sub">Live query output from DuckDB</p>
          </div>
          <button class="btn-ghost" id="btn-export-sql">Export CSV ↗</button>
        </div>
        <div id="sql-table-host" style="overflow-x:auto;"></div>
      </div>

      ${renderPaddockBanner('06', 'Window functions and CTEs turn raw lap timestamps into actionable pit-wall calls.', 'Back to race overview', 'overview')}
    </div>
  `;

  if (!state.sqlExplainerShown) {
    state.sqlExplainerShown = true;
    openSqlExplainerModal();
  }
  document.getElementById('btn-open-sql-help').addEventListener('click', openSqlExplainerModal);

  const editor = document.getElementById('sql-editor');
  const statusEl = document.getElementById('sql-status');
  const tableHost = document.getElementById('sql-table-host');
  let lastResult = null;

  const executeCurrent = async () => {
    statusEl.textContent = 'Executing query...';
    statusEl.style.color = 'var(--ink-muted)';
    try {
      const res = await api.runSql(state.sessionId, editor.value);
      lastResult = res;
      statusEl.textContent = `Returned ${res.row_count} rows in ${res.elapsed_ms} ms`;
      statusEl.style.color = 'var(--driver-a)';

      if (res.rows.length === 0) {
        tableHost.innerHTML = '<div class="mono" style="color:var(--ink-muted);padding:12px;">0 rows returned.</div>';
        return;
      }

      tableHost.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>${res.columns.map((c) => `<th>${c.toUpperCase()}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${res.rows.map((r) => `
              <tr>
                ${res.columns.map((c) => {
                  const v = r[c];
                  const isMarker = c === 'marker' && v === 'SESSION BEST';
                  return `<td class="mono" style="${isMarker ? 'color:var(--accent-crimson);font-weight:700;' : ''}">${v === null || v === undefined ? '—' : v}</td>`;
                }).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } catch (err) {
      statusEl.textContent = err.message;
      statusEl.style.color = 'var(--accent-crimson)';
    }
  };

  document.querySelectorAll('.query-lib-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = queries.find((item) => item.id === btn.dataset.qid);
      if (!q) return;
      activeQuery = q;
      document.querySelectorAll('.query-lib-item').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('sql-title').textContent = q.title;
      document.getElementById('sql-meta').textContent = `${q.filename} / ${q.dialect}`;
      editor.value = q.sql;
      executeCurrent();
    });
  });

  document.getElementById('btn-run-sql').addEventListener('click', executeCurrent);

  document.getElementById('btn-export-sql').addEventListener('click', () => {
    if (!lastResult || !lastResult.rows.length) return;
    const csvLines = [
      lastResult.columns.join(','),
      ...lastResult.rows.map((r) => lastResult.columns.map((c) => JSON.stringify(r[c] ?? '')).join(',')),
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${activeQuery.id}.csv`;
    a.click();
  });

  root.querySelector('[data-banner-nav]')?.addEventListener('click', (e) => switchView(e.currentTarget.dataset.bannerNav));
  await executeCurrent();
}
