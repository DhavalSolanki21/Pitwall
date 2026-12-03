import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Circuit3DCanvas } from '../components/three/Circuit3DCanvas'
import { AeroCar3DCanvas } from '../components/three/AeroCar3DCanvas'
import { CONSTRUCTORS, getConstructorSeasonPoints, GRAND_PRIX_LIST } from '../data/mockF1Data'
import type { Driver, GrandPrix, NavPage, RaceResultRow, SeasonYear } from '../types/f1'

interface OverviewPageProps {
  season: SeasonYear
  gp: GrandPrix
  drivers: Driver[]
  activeDriver: Driver
  classification: RaceResultRow[]
  onNavigate: (page: NavPage) => void
  onSelectDriver: (id: string) => void
}

export function OverviewPage({
  season,
  gp,
  drivers,
  activeDriver,
  classification,
  onNavigate,
  onSelectDriver,
}: OverviewPageProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [animRaces, setAnimRaces] = useState(0)
  const [animDrivers, setAnimDrivers] = useState(0)
  const totalRaces = GRAND_PRIX_LIST.length * 4

  useEffect(() => {
    const obj = { races: 0, drv: 0 }
    const tl = gsap.timeline()
    tl.to(obj, {
      races: totalRaces,
      drv: drivers.length,
      duration: 0.9,
      ease: 'power2.out',
      onUpdate: () => {
        setAnimRaces(Math.round(obj.races))
        setAnimDrivers(Math.round(obj.drv))
      },
    })
    if (rootRef.current) {
      gsap.fromTo(
        rootRef.current.querySelectorAll('.kpi-interactive, .surface-brushed, .surface-pitwall'),
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power2.out' }
      )
    }
    return () => {
      tl.kill()
    }
  }, [season, gp.id, drivers.length, totalRaces])

  const sortedDrivers = [...drivers].sort((a, b) => b.points - a.points)
  const sortedConstructors = [...CONSTRUCTORS].sort(
    (a, b) => getConstructorSeasonPoints(b, season) - getConstructorSeasonPoints(a, season)
  )

  const seasonTrend = GRAND_PRIX_LIST.map((race, idx) => ({
    round: `R${race.round}`,
    paceIndex: +(96.5 - idx * 0.4 + (season === 2025 ? 1.8 : 0)).toFixed(1),
    efficiency: +(91 + (idx % 4) * 1.6).toFixed(1),
  }))

  return (
    <div ref={rootRef} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Editorial Asymmetric Hero */}
      <div className="grid-asymmetric-hero">
        <section
          className="surface-brushed"
          style={{ padding: 18, borderRadius: 4, display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div>
              <div className="section-kicker">3D CIRCUIT TELEMETRY RIBBON // ROUND {gp.round}</div>
              <h1 className="page-title">{gp.name}</h1>
              <div className="font-mono-data" style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
                {gp.circuit} · {gp.trackLengthKm} KM · {gp.laps} LAPS · ΔELEV {gp.elevationDeltaM}M
              </div>
            </div>
            <button className="btn-ghost" onClick={() => onNavigate('race')}>
              OPEN RACE ANALYSIS →
            </button>
          </div>

          <div className="surface-grid" style={{ borderRadius: 3, border: '1px solid var(--border-hairline)' }}>
            <Circuit3DCanvas gp={gp} height={295} />
          </div>
        </section>

        {/* Right Column: Large Numerical KPIs + Latest Race Spotlight */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="surface-pitwall kpi-interactive" style={{ padding: 16, borderRadius: 4, borderTop: '2px solid var(--f1-red)' }}>
              <div className="brand-sub">RACES ANALYZED</div>
              <div className="font-display" style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.05, marginTop: 4 }}>
                {animRaces}
              </div>
              <div className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                2000–2026 ARCHIVE
              </div>
            </div>
            <div className="surface-pitwall kpi-interactive" style={{ padding: 16, borderRadius: 4, borderTop: '2px solid var(--telemetry-cyan)' }}>
              <div className="brand-sub">ACTIVE DRIVERS</div>
              <div className="font-display" style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.05, marginTop: 4 }}>
                {animDrivers}
              </div>
              <div className="font-mono-data" style={{ fontSize: 10, color: 'var(--telemetry-cyan)' }}>
                {drivers.filter((d) => d.isCustom).length} VIRTUAL INJECTED
              </div>
            </div>
            <div className="surface-pitwall kpi-interactive" style={{ padding: 16, borderRadius: 4, borderTop: '2px solid var(--delta-purple)' }}>
              <div className="brand-sub">CONSTRUCTORS</div>
              <div className="font-display" style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.05, marginTop: 4 }}>
                {CONSTRUCTORS.length}
              </div>
              <div className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                WORKS & CUSTOMER
              </div>
            </div>
            <div className="surface-pitwall kpi-interactive" style={{ padding: 16, borderRadius: 4, borderTop: '2px solid var(--sector-amber)' }}>
              <div className="brand-sub">SELECTED SEASON</div>
              <div className="font-display" style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.05, marginTop: 4, color: 'var(--sector-amber)' }}>
                {season}
              </div>
              <div className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                {gp.weather} · {gp.trackTempC}°C
              </div>
            </div>
          </div>

          {/* Latest Race Podium Spotlight */}
          <div className="surface-brushed" style={{ padding: 16, borderRadius: 4, flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span className="brand-sub" style={{ color: 'var(--sector-amber)' }}>
                LATEST CLASSIFICATION PODIUM
              </span>
              <span className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                {gp.city.toUpperCase()}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {classification.slice(0, 3).map((row) => (
                <div
                  key={row.driverId}
                  onClick={() => {
                    onSelectDriver(row.driverId)
                    onNavigate('driver')
                  }}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '34px 1fr auto',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 10px',
                    background: '#090B10',
                    borderRadius: 3,
                    borderLeft: `3px solid ${row.color}`,
                    cursor: 'pointer',
                  }}
                >
                  <span className="font-display" style={{ fontSize: 20, fontWeight: 800 }}>
                    P{row.position}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 12.5 }}>{row.driverName}</div>
                    <div className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                      {row.constructorName} · FL {row.fastestLap}
                    </div>
                  </div>
                  <span className="font-mono-data" style={{ fontSize: 11, color: 'var(--telemetry-cyan)' }}>
                    {row.gapToLeader}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: 3D Aero Car Inspector + Performance Trend */}
      <div className="grid-2">
        <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div>
              <div className="section-kicker">INTERACTIVE 3D AERO & TELEMETRY</div>
              <h2 className="page-title" style={{ fontSize: 22 }}>
                {activeDriver.code} CHASSIS INSPECTOR
              </h2>
            </div>
            <button className="btn-ghost" onClick={() => onNavigate('telemetry')}>
              FULL TELEMETRY →
            </button>
          </div>
          <AeroCar3DCanvas driver={activeDriver} height={240} />
        </section>

        <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
          <div className="section-kicker">SEASON PACE & EFFICIENCY INDEX</div>
          <h2 className="page-title" style={{ fontSize: 22, marginBottom: 14 }}>
            {season} PERFORMANCE TRAJECTORY
          </h2>
          <ResponsiveContainer width="100%" height={290}>
            <AreaChart data={seasonTrend}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="round" tick={{ fill: '#9aa3b2', fontSize: 11 }} />
              <YAxis domain={[85, 102]} tick={{ fill: '#9aa3b2', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#0c0e12', border: '1px solid #2b3242', fontSize: 11 }} />
              <Area
                type="monotone"
                dataKey="paceIndex"
                name="Pace Index"
                stroke="#E10600"
                fill="#E10600"
                fillOpacity={0.18}
                strokeWidth={2.2}
              />
              <Area
                type="monotone"
                dataKey="efficiency"
                name="Aero Efficiency"
                stroke="#00E5EF"
                fill="#00E5EF"
                fillOpacity={0.1}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </section>
      </div>

      {/* Bottom Row: Driver Leaderboard & Constructor Standings */}
      <div className="grid-2">
        <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <div>
              <div className="section-kicker">CHAMPIONSHIP STANDINGS</div>
              <h2 className="page-title" style={{ fontSize: 20 }}>
                DRIVER LEADERBOARD
              </h2>
            </div>
            <button className="btn-ghost" onClick={() => onNavigate('driver')}>
              COMPARE DRIVERS →
            </button>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>POS</th>
                <th>DRIVER</th>
                <th>WINS</th>
                <th>AVG FIN</th>
                <th style={{ textAlign: 'right' }}>PTS</th>
              </tr>
            </thead>
            <tbody>
              {sortedDrivers.slice(0, 6).map((d, idx) => (
                <tr
                  key={d.id}
                  onClick={() => {
                    onSelectDriver(d.id)
                    onNavigate('driver')
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <td className="font-mono-data" style={{ fontWeight: 700 }}>
                    {idx + 1}
                  </td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 3, height: 14, background: d.color }} />
                      <b>{d.code}</b> {d.name}
                    </span>
                  </td>
                  <td className="font-mono-data">{d.wins}</td>
                  <td className="font-mono-data">P{d.avgFinish}</td>
                  <td className="font-mono-data" style={{ textAlign: 'right', fontWeight: 700, color: 'var(--sector-amber)' }}>
                    {d.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <div>
              <div className="section-kicker">TEAM POINTS ({season})</div>
              <h2 className="page-title" style={{ fontSize: 20 }}>
                CONSTRUCTOR STANDINGS
              </h2>
            </div>
            <button className="btn-ghost" onClick={() => onNavigate('constructor')}>
              ANALYTICS →
            </button>
          </div>
          <ResponsiveContainer width="100%" height={235}>
            <BarChart data={sortedConstructors.map((c) => ({ name: c.shortName, pts: getConstructorSeasonPoints(c, season) }))} layout="vertical">
              <CartesianGrid stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <YAxis type="category" dataKey="name" width={92} tick={{ fill: '#f1f3f5', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#0c0e12', border: '1px solid #2b3242', fontSize: 11 }} />
              <Bar dataKey="pts" name="Points" fill="#E10600" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>
      </div>
    </div>
  )
}
