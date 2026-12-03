import { useEffect, useMemo, useState } from 'react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { UserPlus } from 'lucide-react'
import { getStrategy } from '../api'
import { SectorHeatmap } from '../components/charts/SectorHeatmap'
import { generateLapProgression, generateSectorHeatmap, formatLapTime } from '../data/mockF1Data'
import type { Verdict } from '../types'
import type { Driver, GrandPrix, SeasonYear } from '../types/f1'

interface DriverPerformancePageProps {
  season: SeasonYear
  gp: GrandPrix
  drivers: Driver[]
  driverA: Driver
  driverB: Driver
  onSelectDriverA: (id: string) => void
  onSelectDriverB: (id: string) => void
  onOpenAddDriver: () => void
}

export function DriverPerformancePage({
  season,
  gp,
  drivers,
  driverA,
  driverB,
  onSelectDriverA,
  onSelectDriverB,
  onOpenAddDriver,
}: DriverPerformancePageProps) {
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [apiDeg, setApiDeg] = useState<number | null>(null)

  useEffect(() => {
    getStrategy(driverB.code)
      .then((res) => {
        setVerdict(res.verdict)
        setApiDeg(res.degradation_seconds_per_lap)
      })
      .catch(() => {
        setVerdict(null)
        setApiDeg(null)
      })
  }, [driverB.code])

  const dnaData = useMemo(
    () => [
      { axis: 'SINGLE-LAP', a: driverA.dna.singleLap, b: driverB.dna.singleLap },
      { axis: 'RACE STINT', a: driverA.dna.raceStint, b: driverB.dna.raceStint },
      { axis: 'TYRE LIFE', a: driverA.dna.tyreLife, b: driverB.dna.tyreLife },
      { axis: 'WET', a: driverA.dna.wetWeather, b: driverB.dna.wetWeather },
      { axis: 'RACECRAFT', a: driverA.dna.racecraft, b: driverB.dna.racecraft },
      { axis: 'CONSISTENCY', a: driverA.dna.consistency, b: driverB.dna.consistency },
    ],
    [driverA, driverB]
  )

  const lapTrend = useMemo(
    () => generateLapProgression(season, gp.id, [driverA.id, driverB.id], drivers),
    [season, gp.id, driverA.id, driverB.id, drivers]
  )

  const sectorCells = useMemo(
    () => generateSectorHeatmap(gp.id, [driverA, driverB, ...drivers.filter((d) => d.id !== driverA.id && d.id !== driverB.id).slice(0, 4)]),
    [gp.id, driverA, driverB, drivers]
  )

  const scatterA = [
    { x: 1, y: Math.max(1, Math.round(driverA.avgFinish - 1)) },
    { x: 2, y: Math.max(1, Math.round(driverA.avgFinish)) },
    { x: 4, y: Math.max(1, Math.round(driverA.avgFinish - 0.5)) },
    { x: 6, y: Math.max(1, Math.round(driverA.avgFinish + 1)) },
  ]
  const scatterB = [
    { x: 1, y: Math.max(1, Math.round(driverB.avgFinish - 0.5)) },
    { x: 3, y: Math.max(1, Math.round(driverB.avgFinish)) },
    { x: 5, y: Math.max(1, Math.round(driverB.avgFinish + 0.5)) },
    { x: 7, y: Math.max(1, Math.round(driverB.avgFinish + 1)) },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Driver Selection Control Bar */}
      <div
        className="surface-brushed"
        style={{
          padding: '14px 18px',
          borderRadius: 4,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: driverA.color }} />
          <select
            className="ctrl-select"
            value={driverA.id}
            onChange={(e) => onSelectDriverA(e.target.value)}
          >
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} · {d.name} {d.isCustom ? '(VIRTUAL)' : ''}
              </option>
            ))}
          </select>
        </div>

        <span className="font-display" style={{ fontSize: 16, color: 'var(--text-muted)' }}>
          VS
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: driverB.color }} />
          <select
            className="ctrl-select"
            value={driverB.id}
            onChange={(e) => onSelectDriverB(e.target.value)}
          >
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} · {d.name} {d.isCustom ? '(VIRTUAL)' : ''}
              </option>
            ))}
          </select>
        </div>

        <button className="btn-primary" style={{ marginLeft: 'auto' }} onClick={onOpenAddDriver}>
          <UserPlus size={14} /> ADD VIRTUAL DRIVER
        </button>
      </div>

      {/* Head-to-Head Driver Cards + Benchmark Matrix */}
      <div style={{ display: 'grid', gridTemplateColumns: '230px 1fr 230px', gap: 14 }} className="h2h-grid">
        {[driverA, driverB].map((drv, idx) => (
          <div
            key={drv.id}
            className="surface-pitwall"
            style={{
              padding: 14,
              borderRadius: 4,
              borderTop: `3px solid ${drv.color}`,
              order: idx === 0 ? 0 : 2,
            }}
          >
            <div className="font-display" style={{ fontSize: 46, fontWeight: 800, color: drv.color, lineHeight: 1 }}>
              {drv.code}
            </div>
            <div style={{ fontWeight: 700, fontSize: 15, marginTop: 6 }}>{drv.name}</div>
            <div className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
              CAR #{drv.number} · {drv.nationality} {drv.isCustom ? '· VIRTUAL' : ''}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 14 }}>
              <div style={{ background: '#090B10', padding: 8, borderRadius: 3 }}>
                <div className="brand-sub">AVG FINISH</div>
                <div className="font-mono-data" style={{ fontSize: 15, fontWeight: 700 }}>
                  P{drv.avgFinish}
                </div>
              </div>
              <div style={{ background: '#090B10', padding: 8, borderRadius: 3 }}>
                <div className="brand-sub">FASTEST LAP</div>
                <div className="font-mono-data" style={{ fontSize: 13, fontWeight: 700 }}>
                  {formatLapTime(gp.baseLapSec + drv.basePaceOffset - 0.8)}
                </div>
              </div>
            </div>
          </div>
        ))}

        <div className="surface-brushed" style={{ padding: 16, borderRadius: 4, order: 1 }}>
          <div className="section-kicker">HEAD-TO-HEAD BENCHMARK MATRIX</div>
          <h2 className="page-title" style={{ fontSize: 20, marginBottom: 10 }}>
            {driverA.code} VS {driverB.code} DELTA SPLIT
          </h2>
          {[
            ['CAREER / SEASON WINS', String(driverA.wins), String(driverB.wins)],
            ['PODIUM FINISHES', String(driverA.podiums), String(driverB.podiums)],
            ['QUALIFYING VS TEAMMATE', driverA.qualifyingVsTeammate, driverB.qualifyingVsTeammate],
            ['AVG PACE OFFSET VS REF', `${driverA.basePaceOffset}s`, `${driverB.basePaceOffset}s`],
            ['TYRE DEGRADATION SLOPE', `${driverA.tyreDegFactor}s/L`, `${driverB.tyreDegFactor}s/L`],
            ['CONSISTENCY (σ)', `±${driverA.consistencySigma}s`, `±${driverB.consistencySigma}s`],
          ].map(([label, left, right]) => (
            <div
              key={label}
              style={{
                display: 'grid',
                gridTemplateColumns: '95px 1fr 95px',
                padding: '7px 0',
                borderBottom: '1px solid var(--border-hairline)',
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                alignItems: 'center',
              }}
            >
              <b style={{ color: driverA.color }}>{left}</b>
              <span style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: 10 }}>
                {label}
              </span>
              <b style={{ color: driverB.color, textAlign: 'right' }}>{right}</b>
            </div>
          ))}
        </div>
      </div>

      {/* Radar + Quali vs Race Scatter */}
      <div className="grid-2">
        <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
          <div className="section-kicker">6-AXIS CAPABILITY PROFILE</div>
          <h2 className="page-title" style={{ fontSize: 20, marginBottom: 8 }}>
            DRIVER DNA RADAR
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={dnaData}>
              <PolarGrid stroke="rgba(255,255,255,0.12)" />
              <PolarAngleAxis dataKey="axis" tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <Radar name={driverA.code} dataKey="a" stroke={driverA.color} fill={driverA.color} fillOpacity={0.22} />
              <Radar name={driverB.code} dataKey="b" stroke={driverB.color} fill={driverB.color} fillOpacity={0.16} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </RadarChart>
          </ResponsiveContainer>
        </section>

        <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
          <div className="section-kicker">GRID TO FINISH CONVERSION</div>
          <h2 className="page-title" style={{ fontSize: 20, marginBottom: 8 }}>
            QUALIFYING VS RACE POSITION
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <ScatterChart>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" />
              <XAxis type="number" dataKey="x" name="Grid" domain={[0, 10]} tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <YAxis type="number" dataKey="y" name="Finish" domain={[10, 0]} tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#0c0e12', border: '1px solid #2b3242', fontSize: 11 }} />
              <Scatter name={driverA.code} data={scatterA} fill={driverA.color} />
              <Scatter name={driverB.code} data={scatterB} fill={driverB.color} />
            </ScatterChart>
          </ResponsiveContainer>
        </section>
      </div>

      {/* Consistency Pace Trend + Sector Heatmap */}
      <div className="grid-2">
        <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
          <div className="section-kicker">STINT CONSISTENCY & PACE TREND</div>
          <h2 className="page-title" style={{ fontSize: 20, marginBottom: 8 }}>
            LAP TIME DISTRIBUTION ({gp.name.toUpperCase()})
          </h2>
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={lapTrend}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="lap" tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <YAxis domain={['auto', 'auto']} tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#0c0e12', border: '1px solid #2b3242', fontSize: 11 }} />
              <Line type="monotone" dataKey={driverA.code} stroke={driverA.color} strokeWidth={2.4} dot={false} />
              <Line type="monotone" dataKey={driverB.code} stroke={driverB.color} strokeWidth={2.4} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </section>

        <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
          <div className="section-kicker">SECTOR-BY-SECTOR TIMING DELTA</div>
          <h2 className="page-title" style={{ fontSize: 20, marginBottom: 12 }}>
            SECTOR HEATMAP
          </h2>
          <SectorHeatmap cells={sectorCells} />
        </section>
      </div>

      {/* Strategy Verdict Banner (Preserving API integration + deterministic fallback) */}
      <section
        className="surface-brushed"
        style={{
          padding: 16,
          borderRadius: 4,
          borderLeft: `4px solid ${driverB.color}`,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div>
          <div className="brand-sub" style={{ color: 'var(--telemetry-cyan)' }}>
            PITWALL STRATEGY MODEL // {verdict ? 'LIVE FASTAPI VERDICT' : 'SIMULATED BASELINE'}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--text-primary)', marginTop: 4 }}>
            {verdict?.rationale ??
              `${driverB.name} projects an optimal pit window on Lap ${Math.round(gp.laps * 0.34)} with ${(
                apiDeg ?? driverB.tyreDegFactor
              ).toFixed(3)}s/lap degradation slope.`}
          </div>
        </div>
        <span className="pill-badge" style={{ color: 'var(--sector-amber)' }}>
          REC PIT LAP: L{verdict?.recommended_pit_lap ?? Math.round(gp.laps * 0.34)}
        </span>
      </section>
    </div>
  )
}
