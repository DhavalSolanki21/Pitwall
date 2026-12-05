import { useMemo, useState } from 'react'
import { Globe, Search, UserPlus } from 'lucide-react'
import { PageHeader } from '../components/ui/PageHeader'
import { StatePanel } from '../components/ui/StatePanel'
import {
  fetchLiveHistoricalStandings,
  HISTORICAL_LEGENDS,
  HISTORICAL_SEASONS,
} from '../data/historicalArchive'
import { CONSTRUCTORS, getConstructorSeasonPoints, getConstructorSeasonWins, GRAND_PRIX_LIST } from '../data/mockF1Data'
import type { Driver, NavPage, SeasonYear } from '../types/f1'

interface HistoricalExplorerPageProps {
  season: SeasonYear
  drivers: Driver[]
  onSelectSeason: (s: SeasonYear) => void
  onSelectGP: (id: string) => void
  onSelectDriver: (id: string) => void
  onNavigate: (page: NavPage) => void
  onOpenAddDriver: () => void
}

type ExplorerTab = 'seasons' | 'legends' | 'drivers' | 'races' | 'constructors'

interface LiveStandingRow {
  position: string
  points: string
  wins: string
  Driver: { givenName: string; familyName: string; code?: string }
  Constructors: Array<{ name: string }>
}

export function HistoricalExplorerPage({
  season,
  drivers,
  onSelectSeason,
  onSelectGP,
  onSelectDriver,
  onNavigate,
  onOpenAddDriver,
}: HistoricalExplorerPageProps) {
  const [tab, setTab] = useState<ExplorerTab>('seasons')
  const [eraFilter, setEraFilter] = useState<'2000-2026' | 'ALL'>('2000-2026')
  const [search, setSearch] = useState('')
  const [sortAsc, setSortAsc] = useState(false)

  const [liveYear, setLiveYear] = useState<number>(2000)
  const [liveRows, setLiveRows] = useState<LiveStandingRow[] | null>(null)
  const [liveStatus, setLiveStatus] = useState<string>('')

  const filteredSeasons = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = HISTORICAL_SEASONS.filter((s) => {
      if (eraFilter === '2000-2026' && (s.year < 2000 || s.year > 2026)) return false
      return (
        !q ||
        String(s.year).includes(q) ||
        s.championDriver.toLowerCase().includes(q) ||
        s.championTeam.toLowerCase().includes(q)
      )
    })
    return sortAsc ? [...list].reverse() : list
  }, [search, sortAsc, eraFilter])

  const filteredLegends = useMemo(() => {
    const q = search.trim().toLowerCase()
    return HISTORICAL_LEGENDS.filter(
      (l) =>
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.teams.toLowerCase().includes(q) ||
        l.nationality.toLowerCase().includes(q)
    )
  }, [search])

  const filteredDrivers = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = drivers.filter(
      (d) =>
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.nationality.toLowerCase().includes(q)
    )
    return list.sort((a, b) => (sortAsc ? a.points - b.points : b.points - a.points))
  }, [drivers, search, sortAsc])

  const filteredRaces = useMemo(() => {
    const q = search.trim().toLowerCase()
    return GRAND_PRIX_LIST.filter(
      (g) => !q || g.name.toLowerCase().includes(q) || g.circuit.toLowerCase().includes(q)
    )
  }, [search])

  const handleFetchLive = async () => {
    setLiveStatus('Fetching from FastAPI / Jolpica-F1...')
    try {
      const data = await fetchLiveHistoricalStandings(liveYear)
      const list = data?.DriverStandings ?? []
      setLiveRows(list)
      setLiveStatus(list.length ? `Loaded ${list.length} drivers for ${liveYear}` : `No standings found for ${liveYear}`)
    } catch {
      setLiveRows(null)
      setLiveStatus('Start FastAPI backend (:8000) to query live Jolpica-F1 1950–present archive.')
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Historical Data Explorer"
        subtitle="1990–2026 archive & live 1950–2026 Jolpica-F1 queries"
        actions={
          <>
            <div style={{ position: 'relative' }}>
              <Search
                size={13}
                style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                className="ctrl-input"
                style={{ paddingLeft: 28, width: 220 }}
                placeholder="Search champion, team, year..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button className="btn-primary" onClick={onOpenAddDriver}>
              <UserPlus size={13} /> Add Virtual Driver
            </button>
          </>
        }
      />

      {/* Live 1950-Present Jolpica-F1 Archive Query Bar */}
      <div
        className="surface-pitwall"
        style={{
          padding: '12px 16px',
          borderRadius: 4,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <Globe size={15} color="var(--telemetry-cyan)" />
        <span className="font-mono-data" style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
          LIVE JOLPICA-F1 ARCHIVE (2000–2026):
        </span>
        <input
          type="number"
          min={1950}
          max={2026}
          className="ctrl-input"
          style={{ width: 88 }}
          value={liveYear}
          onChange={(e) => setLiveYear(Number(e.target.value))}
        />
        <button className="btn-ghost" onClick={handleFetchLive}>
          QUERY SEASON
        </button>
        <button
          className={eraFilter === '2000-2026' ? 'btn-primary' : 'btn-ghost'}
          style={{ marginLeft: 'auto', padding: '5px 10px', fontSize: 10 }}
          onClick={() => setEraFilter((e) => (e === '2000-2026' ? 'ALL' : '2000-2026'))}
        >
          {eraFilter === '2000-2026' ? 'SHOWING 2000–2026 (27 YRS)' : 'SHOWING 1990–2026'}
        </button>
        {liveStatus && (
          <span className="font-mono-data" style={{ fontSize: 10.5, color: 'var(--sector-amber)' }}>
            {liveStatus}
          </span>
        )}
      </div>

      {liveRows && liveRows.length > 0 && (
        <section className="surface-pitwall" style={{ padding: 16, borderRadius: 4, overflowX: 'auto' }}>
          <div className="section-kicker" style={{ color: 'var(--telemetry-cyan)' }}>
            LIVE API RESULT // {liveYear} DRIVER CHAMPIONSHIP
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>POS</th>
                <th>DRIVER</th>
                <th>CONSTRUCTOR</th>
                <th>WINS</th>
                <th style={{ textAlign: 'right' }}>POINTS</th>
              </tr>
            </thead>
            <tbody>
              {liveRows.slice(0, 12).map((r) => (
                <tr key={`${r.position}-${r.Driver.familyName}`}>
                  <td className="font-mono-data" style={{ fontWeight: 700 }}>P{r.position}</td>
                  <td><b>{r.Driver.givenName} {r.Driver.familyName}</b></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{r.Constructors?.[0]?.name ?? '—'}</td>
                  <td className="font-mono-data">{r.wins}</td>
                  <td className="font-mono-data" style={{ textAlign: 'right', fontWeight: 700, color: 'var(--sector-amber)' }}>{r.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Category Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {(
          [
            ['seasons', `SEASONS ${eraFilter} (${filteredSeasons.length})`],
            ['legends', `ALL-TIME LEGENDS (${HISTORICAL_LEGENDS.length})`],
            ['drivers', `ACTIVE GRID (${drivers.length})`],
            ['races', `CIRCUITS (${GRAND_PRIX_LIST.length})`],
            ['constructors', `CONSTRUCTORS (${CONSTRUCTORS.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            className={tab === id ? 'btn-primary' : 'btn-ghost'}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4, overflowX: 'auto' }}>
        {tab === 'seasons' &&
          (filteredSeasons.length === 0 ? (
            <StatePanel
              kind="empty"
              title="No matching seasons"
              description={`No seasons matched "${search}". Clear the search filter or toggle the 1990–2026 era.`}
            />
          ) : (
            <table className="data-table">
            <thead>
              <tr>
                <th onClick={() => setSortAsc(!sortAsc)}>YEAR {sortAsc ? '▲' : '▼'}</th>
                <th>WORLD CHAMPION</th>
                <th>TEAM</th>
                <th>CONSTRUCTOR CHAMPION</th>
                <th>WINS</th>
                <th>POINTS</th>
                <th>RACES</th>
              </tr>
            </thead>
            <tbody>
              {filteredSeasons.map((s) => (
                <tr
                  key={s.year}
                  onClick={() => {
                    if (s.year >= 2000 && s.year <= 2026) {
                      onSelectSeason(s.year as SeasonYear)
                      onNavigate('overview')
                    }
                  }}
                  style={{ cursor: s.year >= 2000 ? 'pointer' : 'default' }}
                >
                  <td className="font-display" style={{ fontSize: 18, fontWeight: 800 }}>
                    {s.year}
                  </td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 3, height: 14, background: s.teamColor }} />
                      <b>{s.championCode}</b> {s.championDriver}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{s.championTeam}</td>
                  <td>{s.constructorChampion}</td>
                  <td className="font-mono-data">{s.wins}</td>
                  <td className="font-mono-data" style={{ fontWeight: 700, color: 'var(--sector-amber)' }}>
                    {s.points}
                  </td>
                  <td className="font-mono-data">{s.racesHeld}</td>
                </tr>
              ))}
            </tbody>
          </table>
          ))}

        {tab === 'legends' && (
          <table className="data-table">
            <thead>
              <tr>
                <th>DRIVER</th>
                <th>NAT</th>
                <th>ERA</th>
                <th>TITLES</th>
                <th>WINS</th>
                <th>POLES</th>
                <th>PODIUMS</th>
                <th>TEAMS</th>
              </tr>
            </thead>
            <tbody>
              {filteredLegends.map((l) => (
                <tr key={l.name}>
                  <td><b>{l.name}</b></td>
                  <td className="font-mono-data">{l.nationality}</td>
                  <td className="font-mono-data" style={{ color: 'var(--text-secondary)' }}>{l.era}</td>
                  <td className="font-mono-data" style={{ fontWeight: 700, color: 'var(--sector-amber)' }}>{l.championships}</td>
                  <td className="font-mono-data">{l.wins}</td>
                  <td className="font-mono-data">{l.poles}</td>
                  <td className="font-mono-data">{l.podiums}</td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{l.teams}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'drivers' && (
          <table className="data-table">
            <thead>
              <tr>
                <th>NO.</th>
                <th>DRIVER</th>
                <th>NAT</th>
                <th>WINS</th>
                <th>PODIUMS</th>
                <th>POLES</th>
                <th onClick={() => setSortAsc(!sortAsc)}>POINTS {sortAsc ? '▲' : '▼'}</th>
              </tr>
            </thead>
            <tbody>
              {filteredDrivers.map((d) => (
                <tr
                  key={d.id}
                  onClick={() => {
                    onSelectDriver(d.id)
                    onNavigate('driver')
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <td className="font-mono-data">#{d.number}</td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 3, height: 14, background: d.color }} />
                      <b>{d.code}</b> {d.name}
                      {d.isCustom && (
                        <span className="pill-badge" style={{ fontSize: 9, color: 'var(--delta-purple)' }}>
                          VIRTUAL
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="font-mono-data">{d.nationality}</td>
                  <td className="font-mono-data">{d.wins}</td>
                  <td className="font-mono-data">{d.podiums}</td>
                  <td className="font-mono-data">{d.poles}</td>
                  <td className="font-mono-data" style={{ fontWeight: 700, color: 'var(--sector-amber)' }}>
                    {d.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'races' && (
          <table className="data-table">
            <thead>
              <tr>
                <th>ROUND</th>
                <th>GRAND PRIX</th>
                <th>CIRCUIT</th>
                <th>LENGTH</th>
                <th>LAPS</th>
                <th>WEATHER</th>
              </tr>
            </thead>
            <tbody>
              {filteredRaces.map((g) => (
                <tr
                  key={g.id}
                  onClick={() => {
                    onSelectGP(g.id)
                    onNavigate('race')
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <td className="font-mono-data">R{g.round}</td>
                  <td><b>{g.name}</b></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{g.circuit}</td>
                  <td className="font-mono-data">{g.trackLengthKm} km</td>
                  <td className="font-mono-data">{g.laps}</td>
                  <td className="font-mono-data">{g.weather}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'constructors' && (
          <table className="data-table">
            <thead>
              <tr>
                <th>CONSTRUCTOR</th>
                <th>POWER UNIT</th>
                <th>BASE</th>
                <th>{season} PTS</th>
                <th>{season} WINS</th>
              </tr>
            </thead>
            <tbody>
              {CONSTRUCTORS.map((c) => (
                <tr key={c.id} onClick={() => onNavigate('constructor')} style={{ cursor: 'pointer' }}>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 3, height: 14, background: c.color }} />
                      <b>{c.name}</b>
                    </span>
                  </td>
                  <td className="font-mono-data">{c.powerUnit}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{c.base}</td>
                  <td className="font-mono-data" style={{ fontWeight: 700 }}>
                    {getConstructorSeasonPoints(c, season)}
                  </td>
                  <td className="font-mono-data">{getConstructorSeasonWins(c, season)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
