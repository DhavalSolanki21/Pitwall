import { api } from './api.js';
import { renderOverview } from './views/overview.js';
import { renderTelemetry } from './views/telemetry.js';
import { renderStrategy } from './views/strategy.js';
import { renderTrackMap } from './views/trackmap.js';
import { renderRaceControl } from './views/racecontrol.js';
import { renderSqlInsights } from './views/sql.js';

export const state = {
  sessions: [],
  season: 2024,
  sessionId: '2024_italian_race',
  driverA: 'LEC',
  driverB: 'NOR',
  activeView: 'overview',
  selectedLap: null,
  sqlExplainerShown: false,
};

const viewRoot = document.getElementById('view-root');
const selectSeason = document.getElementById('select-season');
const selectSession = document.getElementById('select-session');
const selectDriverA = document.getElementById('select-driver-a');
const selectDriverB = document.getElementById('select-driver-b');

function populateSessionSelect() {
  const filtered = state.sessions.filter((s) => s.season === state.season);
  selectSession.innerHTML = filtered
    .map((s) => `<option value="${s.session_id}">${s.grand_prix}</option>`)
    .join('');
  if (!filtered.some((s) => s.session_id === state.sessionId)) {
    state.sessionId = filtered[0]?.session_id || state.sessions[0]?.session_id;
  }
  selectSession.value = state.sessionId;
}

function populateDriverSelects() {
  const sess = state.sessions.find((s) => s.session_id === state.sessionId);
  if (!sess) return;
  const opts = sess.drivers.map((d) => `<option value="${d.code}">${d.code} · ${d.team}</option>`).join('');
  selectDriverA.innerHTML = opts;
  selectDriverB.innerHTML = opts;

  if (!sess.drivers.some((d) => d.code === state.driverA)) {
    state.driverA = sess.drivers[0]?.code || 'LEC';
  }
  if (!sess.drivers.some((d) => d.code === state.driverB)) {
    state.driverB = sess.drivers[2]?.code || sess.drivers[1]?.code || 'NOR';
  }
  selectDriverA.value = state.driverA;
  selectDriverB.value = state.driverB;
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
  const { sessions } = await api.getSessions();
  state.sessions = sessions;
  selectSeason.value = String(state.season);
  populateSessionSelect();
  populateDriverSelects();

  selectSeason.addEventListener('change', () => {
    state.season = Number(selectSeason.value);
    state.selectedLap = null;
    populateSessionSelect();
    populateDriverSelects();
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
    renderCurrentView();
  });

  selectDriverB.addEventListener('change', () => {
    state.driverB = selectDriverB.value;
    renderCurrentView();
  });

  document.querySelectorAll('.nav-pill').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.getElementById('btn-export').addEventListener('click', () => {
    window.location.href = api.exportCsvUrl(state.sessionId);
  });

  await renderCurrentView();
}

init();
