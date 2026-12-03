import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { F1TVTimingTower } from '../components/f1tv/F1TVTimingTower'
import { generateLapProgression, GRAND_PRIX_LIST } from '../data/mockF1Data'
import type { Driver, GrandPrix, RaceResultRow, SeasonYear } from '../types/f1'

interface RaceAnalysisPageProps {
  season: SeasonYear
  gp: GrandPrix
  onSelectGP: (id: string) => void
  drivers: Driver[]
  classification: RaceResultRow[]
  selectedDriverId: string
  onSelectDriver: (id: string) => void
}

type SortKey = 'position' | 'grid' | 'fastestLapSec' | 'points'

export function RaceAnalysisPage({
  season,
  gp,
  onSelectGP,
  drivers,
  classification,
  selectedDriverId,
  onSelectDriver,
}: RaceAnalysisPageProps) {
  const [sortKey, setSortKey] = useState<SortKey>('position')
  const [sortAsc, setSortAsc] = useState(true)

  const focusDrivers = useMemo(() => drivers.slice(0, 4), [drivers])
  const lapData = useMemo(
    () =>
      generateLapProgression(
        season,
        gp.id,
        focusDrivers.map((d) => d.id),
        drivers
      ),
    [season, gp.id, focusDrivers, drivers]
  )

  const sortedRows = useMemo(() => {
    const copy = [...classification]
    copy.sort((a, b) => {
      const diff = a[sortKey] - b[sortKey]
      return sortAsc ? diff : -diff
    })
    return copy
  }, [classification, sortKey, sortAsc])

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc)
    else {
      setSortKey(key)
      setSortAsc(true)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div
        className="surface-brushed"
        style={{
          padding: '16px 20px',
          borderRadius: 4,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div>
          <div className="section-kicker">GRAND PRIX RACE BREAKDOWN // {season}</div>
          <h1 className="page-title">{gp.name}</h1>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="brand-sub">SELECT GRAND PRIX</span>
          <select
            className="ctrl-select"
            value={gp.id}
            onChange={(e) => onSelectGP(e.target.value)}
          >
            {GRAND_PRIX_LIST.map((g) => (
              <option key={g.id} value={g.id}>
                R{g.round} · {g.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* F1 TV Broadcast Timing Tower */}
      <F1TVTimingTower
        gp={gp}
        classification={classification}
        drivers={drivers}
        selectedDriverId={selectedDriverId}
        onSelectDriver={onSelectDriver}
      />

      {/* Charts: Position Changes & Lap-by-Lap Pace */}
      <div className="grid-2">
        <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
          <div className="section-kicker">RACECRAFT & TRACK POSITION</div>
          <h2 className="page-title" style={{ fontSize: 20, marginBottom: 12 }}>
            POSITION PROGRESSION (LAPS 1–30)
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={lapData}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="lap" tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <YAxis reversed domain={[1, 10]} tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#0c0e12', border: '1px solid #2b3242', fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              {focusDrivers.map((d) => (
                <Area
                  key={d.id}
                  type="monotone"
                  dataKey={`${d.code}_pos`}
                  name={d.code}
                  stroke={d.color}
                  fill={d.color}
                  fillOpacity={0.08}
                  strokeWidth={2}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </section>

        <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
          <div className="section-kicker">FUEL-CORRECTED PACE</div>
          <h2 className="page-title" style={{ fontSize: 20, marginBottom: 12 }}>
            LAP-BY-LAP PACE PROGRESSION (SEC)
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={lapData}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="lap" tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <YAxis domain={['auto', 'auto']} tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#0c0e12', border: '1px solid #2b3242', fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              {focusDrivers.map((d) => (
                <Line
                  key={d.id}
                  type="monotone"
                  dataKey={d.code}
                  name={d.code}
                  stroke={d.color}
                  strokeWidth={2.2}
                  dot={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </section>
      </div>

      {/* Full Sortable Race Classification Table */}
      <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4, overflowX: 'auto' }}>
        <div className="section-kicker">OFFICIAL CLASSIFICATION (CLICK HEADERS TO SORT)</div>
        <h2 className="page-title" style={{ fontSize: 20, marginBottom: 12 }}>
          RACE RESULTS & TIME GAPS
        </h2>
        <table className="data-table">
          <thead>
            <tr>
              <th onClick={() => toggleSort('position')}>POS</th>
              <th>DRIVER</th>
              <th>CONSTRUCTOR</th>
              <th onClick={() => toggleSort('grid')}>GRID</th>
              <th>TOTAL TIME</th>
              <th>GAP</th>
              <th onClick={() => toggleSort('fastestLapSec')}>FASTEST LAP</th>
              <th onClick={() => toggleSort('points')} style={{ textAlign: 'right' }}>
                PTS
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedRows.map((r) => {
              const delta = r.grid - r.position
              return (
                <tr key={r.driverId}>
                  <td className="font-mono-data" style={{ fontWeight: 700 }}>
                    P{r.position}
                  </td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 3, height: 14, background: r.color }} />
                      <b>{r.driverCode}</b> {r.driverName}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{r.constructorName}</td>
                  <td className="font-mono-data">
                    P{r.grid}{' '}
                    <span
                      style={{
                        fontSize: 10,
                        color: delta > 0 ? 'var(--delta-green)' : delta < 0 ? 'var(--f1-red)' : 'var(--text-muted)',
                      }}
                    >
                      {delta > 0 ? `▲${delta}` : delta < 0 ? `▼${Math.abs(delta)}` : '—'}
                    </span>
                  </td>
                  <td className="font-mono-data">{r.totalTime}</td>
                  <td className="font-mono-data" style={{ color: 'var(--telemetry-cyan)' }}>
                    {r.gapToLeader}
                  </td>
                  <td className="font-mono-data">{r.fastestLap}</td>
                  <td className="font-mono-data" style={{ textAlign: 'right', fontWeight: 700 }}>
                    {r.points}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>
    </div>
  )
}
