import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  Activity,
  Archive,
  Disc,
  Flag,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { F1BootLoader } from './components/three/F1BootLoader'
import { AddDriverModal } from './components/modals/AddDriverModal'
import { AICommandDrawer } from './components/modals/AICommandDrawer'
import { GlobalSearchModal } from './components/modals/GlobalSearchModal'
import { SettingsDrawer } from './components/modals/SettingsDrawer'
import {
  BASE_DRIVERS,
  createVirtualDriver,
  generateRaceClassification,
  GRAND_PRIX_LIST,
  SEASONS,
} from './data/mockF1Data'
import { ConstructorAnalyticsPage } from './pages/ConstructorAnalyticsPage'
import { DriverPerformancePage } from './pages/DriverPerformancePage'
import { HistoricalExplorerPage } from './pages/HistoricalExplorerPage'
import { OverviewPage } from './pages/OverviewPage'
import { RaceAnalysisPage } from './pages/RaceAnalysisPage'
import { TelemetryPage } from './pages/TelemetryPage'
import { TyreStrategyPage } from './pages/TyreStrategyPage'
import type { CustomDriverInput, Driver, NavPage, SeasonYear, UnitSettings } from './types/f1'

const NAV_ITEMS: Array<{ id: NavPage; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'race', label: 'Race Analysis', icon: Flag },
  { id: 'driver', label: 'Driver Performance', icon: Users },
  { id: 'telemetry', label: 'Telemetry', icon: Activity },
  { id: 'tyre', label: 'Tyre Strategy', icon: Disc },
  { id: 'constructor', label: 'Constructor Analytics', icon: Trophy },
  { id: 'historical', label: 'Historical Explorer', icon: Archive },
]

const SPECTRUM_COLORS = [
  '#FF8000',
  '#00D2BE',
  '#3671C6',
  '#FBBF24',
  '#00A0DE',
  '#E2E8F0',
  '#229971',
  '#DC2626',
  '#93C5FD',
  '#F472B6',
  '#CBD5E1',
]

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('pitwall-theme')
    return saved === 'light' ? 'light' : 'dark'
  })
  const [booting, setBooting] = useState(true)
  const [activePage, setActivePage] = useState<NavPage>('overview')
  const [season, setSeason] = useState<SeasonYear>(2025)
  const [gpId, setGpId] = useState<string>(GRAND_PRIX_LIST[0].id)
  const [customDrivers, setCustomDrivers] = useState<Driver[]>([])
  const [driverAId, setDriverAId] = useState<string>('nor')
  const [driverBId, setDriverBId] = useState<string>('ver')

  const [showAddDriver, setShowAddDriver] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showAI, setShowAI] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const [settings, setSettings] = useState<UnitSettings>({
    speedUnit: 'kmh',
    density: 'comfortable',
    showTelemetryGrid: true,
  })

  const pageRef = useRef<HTMLDivElement>(null)

  const allDrivers = useMemo(() => [...customDrivers, ...BASE_DRIVERS], [customDrivers])
  const gp = useMemo(
    () => GRAND_PRIX_LIST.find((g) => g.id === gpId) ?? GRAND_PRIX_LIST[0],
    [gpId]
  )
  const driverA = useMemo(
    () => allDrivers.find((d) => d.id === driverAId) ?? allDrivers[0],
    [allDrivers, driverAId]
  )
  const driverB = useMemo(
    () => allDrivers.find((d) => d.id === driverBId) ?? allDrivers[1] ?? allDrivers[0],
    [allDrivers, driverBId]
  )

  const classification = useMemo(
    () => generateRaceClassification(season, gp.id, allDrivers),
    [season, gp.id, allDrivers]
  )

  // Sync theme attribute & localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('pitwall-theme', theme)
  }, [theme])

  // GSAP subtle entrance transition when switching pages (respects reduced motion)
  useEffect(() => {
    if (!pageRef.current || booting) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    gsap.fromTo(
      pageRef.current,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' }
    )
  }, [activePage, booting])

  // Cmd/Ctrl+K global search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setShowSearch((s) => !s)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const handleAddVirtualDriver = (input: CustomDriverInput) => {
    const created = createVirtualDriver(input)
    setCustomDrivers((prev) => [created, ...prev])
    setDriverAId(created.id)
  }

  return (
    <div className={`app-shell ${settings.showTelemetryGrid ? 'surface-grid' : ''}`}>
      <div className="f1-spectrum-bar" aria-hidden="true">
        {SPECTRUM_COLORS.map((col, idx) => (
          <span key={idx} style={{ background: col }} />
        ))}
      </div>
      <div className="film-grain" />

      {booting && (
        <F1BootLoader
          season={season}
          gpName={gp.name}
          onComplete={() => setBooting(false)}
        />
      )}

      {/* Top Command Bar */}
      <header className="topbar surface-carbon">
        <button
          className="btn-ghost mobile-menu-btn"
          onClick={() => setMobileNavOpen((v) => !v)}
          aria-label="Toggle navigation"
          style={{ padding: '6px 8px' }}
        >
          {mobileNavOpen ? <X size={16} /> : <Menu size={16} />}
        </button>

        <div className="brand-mark">
          <div className="brand-slash">P</div>
          <div>
            <div className="brand-title">
              PITWALL <span style={{ color: 'var(--f1-red)' }}>PRO</span>
            </div>
            <div className="brand-sub">F1 PERFORMANCE INTELLIGENCE</div>
          </div>
        </div>

        {/* Season & Grand Prix Flow Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <select
            className="ctrl-select"
            aria-label="Season selector"
            value={season}
            onChange={(e) => setSeason(Number(e.target.value) as SeasonYear)}
          >
            {SEASONS.map((yr) => (
              <option key={yr} value={yr}>
                {yr} SEASON
              </option>
            ))}
          </select>

          <select
            className="ctrl-select topbar-hide-sm"
            aria-label="Grand Prix selector"
            value={gp.id}
            onChange={(e) => setGpId(e.target.value)}
          >
            {GRAND_PRIX_LIST.map((g) => (
              <option key={g.id} value={g.id}>
                R{g.round} · {g.name.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Right Action Cluster */}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="btn-ghost" onClick={() => setShowSearch(true)}>
            <Search size={13} />
            <span className="topbar-hide-sm">SEARCH (⌘K)</span>
          </button>

          <button className="btn-ghost" onClick={() => setShowAddDriver(true)}>
            <UserPlus size={13} color="var(--telemetry-cyan)" />
            <span className="topbar-hide-sm">VIRTUAL DRIVER</span>
          </button>

          <button className="btn-ghost" onClick={() => setShowAI(true)}>
            <Sparkles size={13} color="var(--sector-amber)" />
            <span className="topbar-hide-sm">AI ANALYTICS</span>
          </button>

          <button
            className="btn-ghost"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label="Toggle theme"
            title={`Switch to ${theme === 'light' ? 'Smooth Dark' : 'Atelier Light'} mode`}
          >
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
          </button>

          <button className="btn-ghost" onClick={() => setShowSettings(true)} aria-label="Settings">
            <Settings size={14} />
          </button>

          <div
            className="pill-badge topbar-hide-sm"
            style={{ padding: '5px 10px', borderColor: 'var(--border-machined)' }}
          >
            <UserCheck size={12} color="var(--delta-green)" />
            <span>STRATEGIST</span>
          </div>
        </div>
      </header>

      {/* Carbon-Fibre Navigation Sidebar */}
      <aside className={`sidebar surface-carbon ${mobileNavOpen ? 'mobile-open' : ''}`}>
        <div className="nav-section-label">PITWALL DECK</div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              className={`nav-btn ${activePage === item.id ? 'active' : ''}`}
              onClick={() => {
                setActivePage(item.id)
                setMobileNavOpen(false)
              }}
            >
              <Icon size={16} />
              <span className="nav-label-text">{item.label}</span>
            </button>
          )
        })}

        <div
          className="surface-pitwall sidebar-footer-card"
          style={{ marginTop: 'auto', padding: 12, borderRadius: 3 }}
        >
          <div className="brand-sub" style={{ color: 'var(--telemetry-cyan)' }}>
            ACTIVE DATA STREAM
          </div>
          <div className="font-mono-data" style={{ fontSize: 11, marginTop: 4 }}>
            {season} · {gp.city.toUpperCase()}
          </div>
          <div className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
            {allDrivers.length} DRIVERS ({customDrivers.length} VIRTUAL)
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="main-workspace" ref={pageRef}>
        {activePage === 'overview' && (
          <OverviewPage
            season={season}
            gp={gp}
            drivers={allDrivers}
            activeDriver={driverA}
            classification={classification}
            onNavigate={setActivePage}
            onSelectDriver={(id) => setDriverAId(id)}
          />
        )}

        {activePage === 'race' && (
          <RaceAnalysisPage
            season={season}
            gp={gp}
            onSelectGP={setGpId}
            drivers={allDrivers}
            classification={classification}
            selectedDriverId={driverA.id}
            onSelectDriver={setDriverAId}
          />
        )}

        {activePage === 'driver' && (
          <DriverPerformancePage
            season={season}
            gp={gp}
            drivers={allDrivers}
            driverA={driverA}
            driverB={driverB}
            onSelectDriverA={setDriverAId}
            onSelectDriverB={setDriverBId}
            onOpenAddDriver={() => setShowAddDriver(true)}
          />
        )}

        {activePage === 'telemetry' && (
          <TelemetryPage
            gp={gp}
            drivers={allDrivers}
            driverA={driverA}
            driverB={driverB}
            onSelectDriverA={setDriverAId}
            onSelectDriverB={setDriverBId}
            settings={settings}
          />
        )}

        {activePage === 'tyre' && (
          <TyreStrategyPage
            gp={gp}
            drivers={allDrivers}
            driverA={driverA}
            driverB={driverB}
          />
        )}

        {activePage === 'constructor' && (
          <ConstructorAnalyticsPage season={season} drivers={allDrivers} />
        )}

        {activePage === 'historical' && (
          <HistoricalExplorerPage
            season={season}
            drivers={allDrivers}
            onSelectSeason={setSeason}
            onSelectGP={setGpId}
            onSelectDriver={(id) => setDriverAId(id)}
            onNavigate={setActivePage}
            onOpenAddDriver={() => setShowAddDriver(true)}
          />
        )}
      </main>

      {/* Bottom Live Telemetry Ticker */}
      <footer className="status-ticker">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <span className="live-dot" />
          TELEMETRY BUS: SYNCHRONIZED · {season} {gp.name.toUpperCase()} · {gp.trackTempC}°C TRACK
        </span>
        <span style={{ color: 'var(--telemetry-cyan)' }}>
          COMPARE: {driverA.code} VS {driverB.code}
        </span>
      </footer>

      {/* Modals & Drawers */}
      {showAddDriver && (
        <AddDriverModal
          onClose={() => setShowAddDriver(false)}
          onCreate={handleAddVirtualDriver}
        />
      )}

      {showSearch && (
        <GlobalSearchModal
          drivers={allDrivers}
          onClose={() => setShowSearch(false)}
          onSelectDriver={(id) => setDriverAId(id)}
          onSelectGP={setGpId}
          onNavigate={setActivePage}
        />
      )}

      {showSettings && (
        <SettingsDrawer
          settings={settings}
          onChange={setSettings}
          onReplayBoot={() => setBooting(true)}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showAI && (
        <AICommandDrawer
          season={season}
          drivers={allDrivers}
          onClose={() => setShowAI(false)}
        />
      )}
    </div>
  )
}

export default App
