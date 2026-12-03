import { useMemo, useState } from 'react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { TyreStintTimeline } from '../components/charts/TyreStintTimeline'
import { generateTyreStints } from '../data/mockF1Data'
import type { Driver, GrandPrix } from '../types/f1'

interface TyreStrategyPageProps {
  gp: GrandPrix
  drivers: Driver[]
  driverA: Driver
  driverB: Driver
}

export function TyreStrategyPage({ gp, drivers, driverA, driverB }: TyreStrategyPageProps) {
  const [simPitLap, setSimPitLap] = useState(Math.round(gp.laps * 0.34))
  const stints = useMemo(() => generateTyreStints(gp.id, drivers), [gp.id, drivers])

  const degradationCurve = useMemo(() => {
    const rows = []
    for (let age = 1; age <= 24; age++) {
      const cliffA = age > 16 ? (age - 16) * 0.14 : 0
      const cliffB = age > 18 ? (age - 18) * 0.12 : 0
      rows.push({
        age,
        [driverA.code]: +(gp.baseLapSec + driverA.basePaceOffset + age * driverA.tyreDegFactor + cliffA).toFixed(3),
        [driverB.code]: +(gp.baseLapSec + driverB.basePaceOffset + age * driverB.tyreDegFactor + cliffB).toFixed(3),
      })
    }
    return rows
  }, [gp.baseLapSec, driverA, driverB])

  const projectedGain = useMemo(() => {
    const optimal = Math.round(gp.laps * 0.34)
    const offset = Math.abs(simPitLap - optimal)
    return +(1.45 - offset * 0.24).toFixed(2)
  }, [gp.laps, simPitLap])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div
        className="surface-brushed"
        style={{
          padding: '14px 18px',
          borderRadius: 4,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div>
          <div className="section-kicker">COMPOUND STINT & THERMAL DEGRADATION // {gp.name.toUpperCase()}</div>
          <h1 className="page-title">TYRE & PIT STOP STRATEGY</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="pill-badge" style={{ borderColor: '#E10600', color: '#E10600' }}>S · SOFT</span>
          <span className="pill-badge" style={{ borderColor: '#F6C915', color: '#F6C915' }}>M · MEDIUM</span>
          <span className="pill-badge" style={{ borderColor: '#E8EAED', color: '#E8EAED' }}>H · HARD</span>
        </div>
      </div>

      {/* Stint Gantt Timeline */}
      <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
        <div className="section-kicker">RACE STINT ALLOCATION ({gp.laps} LAPS)</div>
        <h2 className="page-title" style={{ fontSize: 20, marginBottom: 14 }}>
          TYRE COMPOUND & PIT WINDOW TIMELINE
        </h2>
        <TyreStintTimeline stints={stints} totalLaps={gp.laps} />
      </section>

      <div className="grid-2">
        {/* Degradation Curve */}
        <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
          <div className="section-kicker">THERMAL DROP-OFF & PACE CLIFF</div>
          <h2 className="page-title" style={{ fontSize: 20, marginBottom: 12 }}>
            TYRE AGE DEGRADATION ({driverA.code} VS {driverB.code})
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={degradationCurve}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="age" tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <YAxis domain={['auto', 'auto']} tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#0c0e12', border: '1px solid #2b3242', fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey={driverA.code} stroke={driverA.color} strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey={driverB.code} stroke={driverB.color} strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </section>

        {/* Interactive Undercut Simulator */}
        <section className="surface-brushed" style={{ padding: 18, borderRadius: 4, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <div className="section-kicker">INTERACTIVE STRATEGY SIMULATOR</div>
            <h2 className="page-title" style={{ fontSize: 20 }}>
              UNDERCUT / OVERCUT WINDOW
            </h2>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 11, marginBottom: 6 }}>
              <span>TARGET PIT STOP LAP</span>
              <b style={{ color: 'var(--telemetry-cyan)' }}>LAP {simPitLap} / {gp.laps}</b>
            </div>
            <input
              type="range"
              min={8}
              max={Math.max(15, gp.laps - 10)}
              value={simPitLap}
              onChange={(e) => setSimPitLap(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--f1-red)' }}
            />
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            <div style={{ background: '#090B10', padding: 12, borderRadius: 3 }}>
              <div className="brand-sub">PROJECTED NET DELTA</div>
              <div
                className="font-mono-data"
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: projectedGain >= 0 ? 'var(--delta-green)' : 'var(--f1-red)',
                  marginTop: 4,
                }}
              >
                {projectedGain >= 0 ? `+${projectedGain}s` : `${projectedGain}s`}
              </div>
              <div className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                {projectedGain >= 0 ? 'NET UNDERCUT GAIN' : 'TRAFFIC / OVERCUT LOSS'}
              </div>
            </div>

            <div style={{ background: '#090B10', padding: 12, borderRadius: 3 }}>
              <div className="brand-sub">PIT LANE LOSS</div>
              <div className="font-mono-data" style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>
                22.4s
              </div>
              <div className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                STATIONARY ~2.3s
              </div>
            </div>
          </div>

          <div className="font-mono-data" style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 'auto' }}>
            {driverA.code} deg slope: <b>{driverA.tyreDegFactor}s/lap</b> · {driverB.code} deg slope:{' '}
            <b>{driverB.tyreDegFactor}s/lap</b>
          </div>
        </section>
      </div>
    </div>
  )
}
