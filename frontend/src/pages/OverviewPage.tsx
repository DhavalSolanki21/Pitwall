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
import { Activity, ArrowUpRight, Disc, Flag, Users } from 'lucide-react'
import { Circuit3DCanvas } from '../components/three/Circuit3DCanvas'
import { AeroCar3DCanvas } from '../components/three/AeroCar3DCanvas'
import { ChartFrame } from '../components/ui/ChartFrame'
import { DriverBadge } from '../components/ui/IdentityBadges'
import { MetricDisplay } from '../components/ui/MetricDisplay'
import { PageHeader } from '../components/ui/PageHeader'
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
  const totalRaces = GRAND_PRIX_LIST.length * 4
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const [animRaces, setAnimRaces] = useState(prefersReduced ? totalRaces : 0)
  const [animDrivers, setAnimDrivers] = useState(prefersReduced ? drivers.length : 0)

  useEffect(() => {
    if (prefersReduced) return
    const obj = { races: 0, drv: 0 }
    const tl = gsap.timeline()
    tl.to(obj, {
      races: totalRaces,
      drv: drivers.length,
      duration: 0.8,
      ease: 'power2.out',
      onUpdate: () => {
        setAnimRaces(Math.round(obj.races))
        setAnimDrivers(Math.round(obj.drv))
      },
    })
    return () => {
      tl.kill()
    }
  }, [season, gp.id, drivers.length, totalRaces, prefersReduced])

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
    <div ref={rootRef} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        title={gp.name}
        subtitle={`${season} Season · Round ${gp.round} · ${gp.circuit} (${gp.trackLengthKm} km, ${gp.laps} laps, Δ${gp.elevationDeltaM}m)`}
        badge={
          <span className="pill-badge" style={{ color: 'var(--telemetry-cyan)' }}>
            {gp.weather} · {gp.trackTempC}°C
          </span>
        }
        actions={
          <button className="btn-primary" onClick={() => onNavigate('race')}>
            Open Race Analysis <ArrowUpRight size={14} />
          </button>
        }
      />

      {/* Asymmetric Hero: 3D Circuit Focal Point + Key Metrics & Podium */}
      <div className="grid-asymmetric-hero">
        <section
          className="surface-grid"
          style={{
            borderRadius: 12,
            border: '1px solid var(--border-machined)',
            padding: 12,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <Circuit3DCanvas gp={gp} height={315} />
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="grid-2" style={{ gap: 12 }}>
            <MetricDisplay
              label="Races Analyzed"
              value={animRaces}
              detail="2000–2026 Archive"
              accent="var(--f1-red)"
            />
            <MetricDisplay
              label="Active Drivers"
              value={animDrivers}
              detail={`${drivers.filter((d) => d.isCustom).length} virtual injected`}
              accent="var(--telemetry-cyan)"
            />
            <MetricDisplay
              label="Constructors"
              value={CONSTRUCTORS.length}
              detail="Works & customer teams"
            />
            <MetricDisplay
              label="Selected Season"
              value={season}
              detail={`${gp.corners} corners · ${gp.city}`}
              accent="var(--sector-amber)"
            />
          </div>

          <div className="surface-pitwall" style={{ padding: 16, flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span className="brand-sub">Classification Podium</span>
              <span className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                {gp.city.toUpperCase()}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {classification.slice(0, 3).map((row) => (
                <button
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
                    padding: '9px 12px',
                    background: 'var(--surface-subtle)',
                    border: '1px solid var(--border-hairline)',
                    borderRadius: 8,
                    cursor: 'pointer',
                    textAlign: 'left',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span className="font-display" style={{ fontSize: 20, fontWeight: 800 }}>
                    P{row.position}
                  </span>
                  <div>
                    <DriverBadge code={row.driverCode} name={row.driverName} color={row.color} />
                    <div className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                      {row.constructorName} · FL {row.fastestLap}
                    </div>
                  </div>
                  <span className="font-mono-data" style={{ fontSize: 11, color: 'var(--telemetry-cyan)' }}>
                    {row.gapToLeader}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Analytical Tool Shortcuts */}
      <div className="grid-4">
        {(
          [
            ['telemetry', 'Telemetry Workstation', 'Speed, throttle, brake, RPM & gear', Activity],
            ['driver', 'Driver Comparison', 'Head-to-head delta & DNA radar', Users],
            ['tyre', 'Tyre & Pit Strategy', 'Stints, degradation & undercut sim', Disc],
            ['race', 'F1 TV Timing Tower', 'Lap scrubber, gaps & mini-sectors', Flag],
          ] as const
        ).map(([page, title, desc, Icon]) => (
          <button
            key={page}
            className="surface-pitwall kpi-interactive"
            onClick={() => onNavigate(page)}
            style={{
              padding: '14px 16px',
              textAlign: 'left',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              color: 'var(--text-primary)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Icon size={16} color="var(--telemetry-cyan)" />
              <ArrowUpRight size={14} color="var(--text-muted)" />
            </div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>{title}</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{desc}</div>
          </button>
        ))}
      </div>

      {/* Middle Row: 3D Aero Inspector + Season Pace Trajectory */}
      <div className="grid-2">
        <ChartFrame
          title={`${activeDriver.code} Chassis Aero Inspector`}
          meta="Interactive wind tunnel · Select wing, floor, power unit or DRS"
          action={
            <button className="btn-ghost" onClick={() => onNavigate('telemetry')}>
              Full Telemetry →
            </button>
          }
        >
          <AeroCar3DCanvas driver={activeDriver} height={240} />
        </ChartFrame>

        <ChartFrame
          title={`${season} Performance Trajectory`}
          meta="Simulated season pace index vs aero efficiency across rounds"
        >
          <ResponsiveContainer width="100%" height={295}>
            <AreaChart data={seasonTrend}>
              <CartesianGrid stroke="var(--border-hairline)" vertical={false} />
              <XAxis dataKey="round" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <YAxis domain={[85, 102]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  background: 'var(--surface-card)',
                  border: '1px solid var(--border-machined)',
                  color: 'var(--text-primary)',
                  fontSize: 11,
                }}
              />
              <Area
                type="monotone"
                dataKey="paceIndex"
                name="Pace Index"
                stroke="#E10600"
                fill="#E10600"
                fillOpacity={0.14}
                strokeWidth={2.2}
              />
              <Area
                type="monotone"
                dataKey="efficiency"
                name="Aero Efficiency"
                stroke="#00D8E8"
                fill="#00D8E8"
                fillOpacity={0.08}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartFrame>
      </div>

      {/* Bottom Editorial Bands (Varied proportions, no repetitive card frames) */}
      <div className="grid-2">
        <ChartFrame
          variant="editorial"
          title="Driver Leaderboard"
          meta={`Active ${season} championship order`}
          action={
            <button className="btn-ghost" onClick={() => onNavigate('driver')}>
              Compare →
            </button>
          }
        >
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
                    <DriverBadge code={d.code} name={d.name} color={d.color} isCustom={d.isCustom} />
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
        </ChartFrame>

        <ChartFrame
          variant="editorial"
          title="Constructor Standings"
          meta={`${season} team points`}
          action={
            <button className="btn-ghost" onClick={() => onNavigate('constructor')}>
              Analytics →
            </button>
          }
        >
          <ResponsiveContainer width="100%" height={240}>
            <BarChart
              data={sortedConstructors.map((c) => ({
                name: c.shortName,
                pts: getConstructorSeasonPoints(c, season),
              }))}
              layout="vertical"
            >
              <CartesianGrid stroke="var(--border-hairline)" horizontal={false} />
              <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
              <YAxis type="category" dataKey="name" width={92} tick={{ fill: 'var(--text-primary)', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  background: 'var(--surface-card)',
                  border: '1px solid var(--border-machined)',
                  color: 'var(--text-primary)',
                  fontSize: 11,
                }}
              />
              <Bar dataKey="pts" name="Points" fill="#E10600" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
      </div>
    </div>
  )
}
