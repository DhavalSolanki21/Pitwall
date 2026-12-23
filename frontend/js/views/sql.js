import { api } from '../api.js';
import { renderHeroBand, renderPaddockBanner } from '../hero.js';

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
        <span><span class="section-bar-num">05</span> &nbsp;/&nbsp; SQL INSIGHTS &amp; DATA EXPLORER</span>
        <span>${overview.circuit.short_name} &nbsp;/&nbsp; LIVE DUCKDB</span>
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

      ${renderPaddockBanner('05', 'Window functions and CTEs turn raw lap timestamps into actionable pit-wall calls.', 'Back to race overview', 'overview')}
    </div>
  `;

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
