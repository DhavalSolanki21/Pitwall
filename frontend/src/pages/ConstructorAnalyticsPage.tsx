import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { PageHeader } from '../components/ui/PageHeader'
import { CONSTRUCTORS, getConstructorSeasonPoints, GRAND_PRIX_LIST } from '../data/mockF1Data'
import type { Driver, SeasonYear } from '../types/f1'

interface ConstructorAnalyticsPageProps {
  season: SeasonYear
  drivers: Driver[]
}

const COMPARE_YEARS = [2026, 2025, 2024, 2023, 2022, 2018, 2012, 2008, 2004, 2000]

export function ConstructorAnalyticsPage({ season, drivers }: ConstructorAnalyticsPageProps) {
  const sortedConstructors = useMemo(
    () =>
      [...CONSTRUCTORS].sort(
        (a, b) => getConstructorSeasonPoints(b, season) - getConstructorSeasonPoints(a, season)
      ),
    [season]
  )

  const pointsProgression = useMemo(
    () =>
      GRAND_PRIX_LIST.map((gp, idx) => {
        const row: Record<string, string | number> = { round: `R${gp.round}` }
        sortedConstructors.slice(0, 4).forEach((c) => {
          const total = getConstructorSeasonPoints(c, season)
          row[c.shortName] = Math.round((total / GRAND_PRIX_LIST.length) * (idx + 1))
        })
        return row
      }),
    [season, sortedConstructors]
  )

  const driverContrib = useMemo(
    () =>
      sortedConstructors.map((c) => {
        const teamDrivers = drivers.filter((d) => d.constructorId === c.id)
        const total = getConstructorSeasonPoints(c, season)
        const leadPts = teamDrivers[0]?.points ?? Math.round(total * 0.56)
        const secondPts = teamDrivers[1]?.points ?? Math.round(total * 0.44)
        return {
          name: c.shortName,
          lead: leadPts,
          second: secondPts,
        }
      }),
    [sortedConstructors, drivers, season]
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Constructor Analytics"
        subtitle={`${season} season · Works & customer team points progression, car split & 2000–2026 benchmark`}
      />

      {/* Points Progression & Driver Contribution */}
      <div className="grid-2">
        <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
          <div className="section-kicker">CHAMPIONSHIP TRAJECTORY</div>
          <h2 className="page-title" style={{ fontSize: 20, marginBottom: 12 }}>
            CONSTRUCTOR POINTS PROGRESSION
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={pointsProgression}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="round" tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <YAxis tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: 'var(--surface-card)', border: '1px solid var(--border-machined)', color: 'var(--text-primary)', fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              {sortedConstructors.slice(0, 4).map((c) => (
                <Line
                  key={c.id}
                  type="monotone"
                  dataKey={c.shortName}
                  stroke={c.color}
                  strokeWidth={2.4}
                  dot={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </section>

        <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
          <div className="section-kicker">POINTS SPLIT BY CAR</div>
          <h2 className="page-title" style={{ fontSize: 20, marginBottom: 12 }}>
            DRIVER CONTRIBUTION BREAKDOWN
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={driverContrib}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <YAxis tick={{ fill: '#9aa3b2', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: 'var(--surface-card)', border: '1px solid var(--border-machined)', color: 'var(--text-primary)', fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="lead" name="Car 1 Points" stackId="a" fill="#00E5EF" />
              <Bar dataKey="second" name="Car 2 Points" stackId="a" fill="#E10600" />
            </BarChart>
          </ResponsiveContainer>
        </section>
      </div>

      {/* Historical Multi-Season Comparison Table */}
      <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4, overflowX: 'auto' }}>
        <div className="section-kicker">MULTI-SEASON BENCHMARK (2022–2025)</div>
        <h2 className="page-title" style={{ fontSize: 20, marginBottom: 12 }}>
          CONSTRUCTOR STANDINGS & HISTORICAL COMPARISON
        </h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>POS</th>
              <th>CONSTRUCTOR</th>
              <th>POWER UNIT</th>
              <th>BASE</th>
              {COMPARE_YEARS.map((yr) => (
                <th key={yr} style={{ textAlign: 'right' }}>
                  {yr} PTS
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedConstructors.map((c, idx) => (
              <tr key={c.id}>
                <td className="font-mono-data" style={{ fontWeight: 700 }}>
                  P{idx + 1}
                </td>
                <td>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 3, height: 14, background: c.color }} />
                    <b>{c.name}</b>
                  </span>
                </td>
                <td className="font-mono-data">{c.powerUnit}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{c.base}</td>
                {COMPARE_YEARS.map((yr) => (
                  <td
                    key={yr}
                    className="font-mono-data"
                    style={{
                      textAlign: 'right',
                      fontWeight: yr === season ? 700 : 400,
                      color: yr === season ? 'var(--sector-amber)' : 'var(--text-secondary)',
                    }}
                  >
                    {getConstructorSeasonPoints(c, yr)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
