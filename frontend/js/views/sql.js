import { api } from '../api.js?v=20261228';
import { renderHeroBand, renderPaddockBanner } from '../hero.js?v=20261227';

function showSqlExplainerModal() {
  const existing = document.getElementById('sql-explainer-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'sql-explainer-modal';
  modal.className = 'modal-backdrop';
  modal.innerHTML = `
    <div class="modal-card view-animate">
      <div class="card-eyebrow">SQL ANALYTICAL WAREHOUSE GUIDE</div>
      <h2 class="card-title" style="font-size:22px; margin-bottom:10px;">What does SQL Insights do?</h2>
      <p style="color:var(--ink-secondary); margin:0 0 14px;">
        <strong>SQL Insights</strong> lets you query the live <strong>DuckDB / PostgreSQL</strong> Formula 1 timing database directly from your browser using standard read-only SQL (<code>SELECT</code> and <code>WITH</code> CTEs).
      </p>
      <div style="background:var(--bg-parchment); border:1px solid var(--border-hairline); border-radius:10px; padding:12px 14px; margin-bottom:14px;">
        <div class="mono" style="font-size:11px; font-weight:700; margin-bottom:6px;">AVAILABLE RELATIONAL TABLES</div>
        <div class="mono" style="font-size:11.5px; color:var(--ink-secondary); line-height:1.65;">
          • <b>laps</b> (lap_time_s, sector_1_us, compound, tyre_age, stint_number, gap_to_leader_s)<br/>
          • <b>session_drivers</b> (driver_code, team, chassis_name, power_unit, finish_pos, fastest_lap_s)<br/>
          • <b>season_cars</b> (season, team, chassis_name, power_unit, aero_era, min_weight_kg, top_speed_kph)<br/>
          • <b>telemetry_samples</b> (distance_m, speed_kph, throttle_pct, brake_on, gear, drs_open)<br/>
          • <b>race_control_events</b> &amp; <b>micro_sectors</b> &amp; <b>circuits</b>
        </div>
      </div>
      <p style="color:var(--ink-secondary); font-size:13px; margin:0 0 18px;">
        Pick any of the <strong>6 pre-built strategy queries</strong> on the right (Sector Dominance, Pit Transit, Stint Pace, Rolling Deg, Gap Trace, Undercut Outcomes) or edit the SQL editor yourself and click <strong>Run preview →</strong>.
      </p>
      <div style="display:flex; justify-content:flex-end; gap:10px;">
        <button class="btn-volt" id="btn-close-sql-modal">Got it, start querying →</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  document.getElementById('btn-close-sql-modal').addEventListener('click', () => modal.remove());
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

export async function renderSqlInsights(root, state, switchView) {
  const [overview, libRes] = await Promise.all([
    api.getOverview(state.sessionId, state.driverA, state.driverB),
    api.getSqlLibrary(),
  ]);
  const queries = Array.isArray(libRes?.queries) ? libRes.queries : [];
  let activeQuery = queries[0] || { id: 'custom', num: '01', title: 'Custom SQL', filename: 'custom.sql', dialect: 'DuckDB', badge: 'SQL', sql: 'SELECT 1;' };

  root.innerHTML = `
    <div class="view-animate">
      ${renderHeroBand(overview, 'Inspect and query the DuckDB / PostgreSQL timing warehouse with live read-only SQL.')}

      <div class="section-bar">
        <span><span class="section-bar-num">06</span> &nbsp;/&nbsp; SQL INSIGHTS &amp; DATA EXPLORER</span>
        <button class="btn-ghost" id="btn-open-sql-help" style="padding:4px 12px;">How SQL Insights works ?</button>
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

      const cols = Array.isArray(res.columns) ? res.columns : [];
      const rows = Array.isArray(res.rows) ? res.rows : [];
      if (rows.length === 0) {
        tableHost.innerHTML = '<div class="mono" style="color:var(--ink-muted);padding:12px;">0 rows returned.</div>';
        return;
      }

      tableHost.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>${cols.map((c) => `<th>${String(c).toUpperCase()}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${rows.map((r) => `
              <tr>
                ${cols.map((c) => {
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
  document.getElementById('btn-open-sql-help').addEventListener('click', showSqlExplainerModal);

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

  if (!sessionStorage.getItem('pitwall_sql_intro_seen')) {
    sessionStorage.setItem('pitwall_sql_intro_seen', '1');
    showSqlExplainerModal();
  }

  await executeCurrent();
}
