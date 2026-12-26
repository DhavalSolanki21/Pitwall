import { api } from './api.js?v=20261229';
import { renderOverview } from './views/overview.js?v=20261229';
import { renderTelemetry } from './views/telemetry.js?v=20261229';
import { renderStrategy } from './views/strategy.js?v=20261229';
import { renderTrackMap } from './views/trackmap.js?v=20261229';
import { renderRaceControl } from './views/racecontrol.js?v=20261229';
import { renderSqlInsights } from './views/sql.js?v=20261229';

export const state = {
  sessions: [],
  season: 2025,
  sessionId: '2025_italian_race',
  driverA: 'NOR',
  driverB: 'LEC',
  activeView: 'overview',
  selectedLap: null,
};

const viewRoot = document.getElementById('view-root');
const selectSeason = document.getElementById('select-season');
const selectSession = document.getElementById('select-session');
const selectDriverA = document.getElementById('select-driver-a');
const selectDriverB = document.getElementById('select-driver-b');

function populateGrandPrixSelect() {
  const filtered = state.sessions.filter((s) => s.season === Number(state.season));
  selectSession.innerHTML = filtered
    .map((s) => `<option value="${s.session_id}">${s.grand_prix}</option>`)
    .join('');

  if (!filtered.some((s) => s.session_id === state.sessionId)) {
    state.sessionId = filtered[0]?.session_id || state.sessions[0]?.session_id;
  }
  selectSession.value = state.sessionId;
  populateDriverSelects();
}

function populateDriverSelects() {
  const sess = state.sessions.find((s) => s.session_id === state.sessionId);
  if (!sess) return;
  const drivers = Array.isArray(sess.drivers) ? sess.drivers : [];
  const opts = drivers
    .map((d) => `<option value="${d.code}">P${d.finish_pos} · ${d.code} (${d.team}${d.chassis ? ' · ' + d.chassis : ''})</option>`)
    .join('');
  selectDriverA.innerHTML = opts;
  selectDriverB.innerHTML = opts;

  if (!drivers.some((d) => d.code === state.driverA)) {
    state.driverA = drivers[0]?.code || 'NOR';
  }
  if (!drivers.some((d) => d.code === state.driverB)) {
    state.driverB = drivers[2]?.code || drivers[1]?.code || 'LEC';
  }
  selectDriverA.value = state.driverA;
  selectDriverB.value = state.driverB;
  syncDriverDots();
}

function syncDriverDots() {
  const sess = state.sessions.find((s) => s.session_id === state.sessionId);
  const drivers = Array.isArray(sess?.drivers) ? sess.drivers : [];
  const da = drivers.find((d) => d.code === state.driverA);
  const db = drivers.find((d) => d.code === state.driverB);
  const dotA = document.querySelector('.dot-a');
  const dotB = document.querySelector('.dot-b');
  if (dotA && da?.color) dotA.style.background = da.color;
  if (dotB && db?.color) dotB.style.background = db.color;
}

export async function switchView(viewName) {
  state.activeView = viewName;
  document.querySelectorAll('.nav-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
  await renderCurrentView();
}

async function renderCurrentView() {
  viewRoot.innerHTML = `<div class="card mono" style="color:var(--ink-muted)">Loading ${state.activeView} data...</div>`;
  try {
    if (state.activeView === 'overview') {
      await renderOverview(viewRoot, state, switchView);
    } else if (state.activeView === 'telemetry') {
      await renderTelemetry(viewRoot, state, switchView);
    } else if (state.activeView === 'strategy') {
      await renderStrategy(viewRoot, state, switchView);
    } else if (state.activeView === 'trackmap') {
      await renderTrackMap(viewRoot, state, switchView);
    } else if (state.activeView === 'racecontrol') {
      await renderRaceControl(viewRoot, state, switchView);
    } else if (state.activeView === 'sql') {
      await renderSqlInsights(viewRoot, state, switchView);
    }
  } catch (err) {
    viewRoot.innerHTML = `<div class="card" style="border-color:var(--accent-crimson);color:var(--accent-crimson);">Error loading view: ${err.message}</div>`;
  }
}

async function init() {
  try {
    const res = await api.getSessions();
    const sessions = Array.isArray(res?.sessions) ? res.sessions : [];
    if (!sessions.length) {
      throw new Error('No sessions returned from /api/sessions.');
    }
    state.sessions = sessions;

    const seasons = [...new Set(sessions.map((s) => s.season))].sort((a, b) => b - a);
    selectSeason.innerHTML = seasons.map((yr) => `<option value="${yr}">${yr}</option>`).join('');
    state.season = seasons[0] || 2025;
    selectSeason.value = String(state.season);

    populateGrandPrixSelect();

    selectSeason.addEventListener('change', () => {
      state.season = Number(selectSeason.value);
      state.selectedLap = null;
      populateGrandPrixSelect();
      renderCurrentView();
    });

    selectSession.addEventListener('change', () => {
      state.sessionId = selectSession.value;
      state.selectedLap = null;
      populateDriverSelects();
      renderCurrentView();
    });

    selectDriverA.addEventListener('change', () => {
      state.driverA = selectDriverA.value;
      syncDriverDots();
      renderCurrentView();
    });

    selectDriverB.addEventListener('change', () => {
      state.driverB = selectDriverB.value;
      syncDriverDots();
      renderCurrentView();
    });

    document.querySelectorAll('.nav-pill').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    document.getElementById('btn-export').addEventListener('click', () => {
      window.location.href = api.exportCsvUrl(state.sessionId);
    });

    await renderCurrentView();
  } catch (err) {
    viewRoot.innerHTML = `<div class="card" style="border-color:var(--accent-crimson);color:var(--accent-crimson);">Error initializing pitwall.sql: ${err.message}</div>`;
  }
}

init();
