import { useMemo, useState } from 'react'
import { formatLapTime } from '../../data/mockF1Data'
import type { Driver, GrandPrix, RaceResultRow, TyreCompound } from '../../types/f1'

interface F1TVTimingTowerProps {
  gp: GrandPrix
  classification: RaceResultRow[]
  drivers: Driver[]
  selectedDriverId: string
  onSelectDriver: (id: string) => void
}

const COMPOUND_COLOR: Record<TyreCompound, string> = {
  SOFT: '#FF1E1A',
  MEDIUM: '#FBBF24',
  HARD: '#F1F5F9',
  INTER: '#10B981',
  WET: '#3B82F6',
}

type MiniColor = '#A855F7' | '#10B981' | '#FBBF24'

function miniSectors(seed: number): MiniColor[] {
  const palette: MiniColor[] = ['#A855F7', '#10B981', '#FBBF24']
  return [0, 1, 2, 3, 4, 5].map((i) => palette[(seed + i * 7) % 3])
}

export function F1TVTimingTower({
  gp,
  classification,
  drivers,
  selectedDriverId,
  onSelectDriver,
}: F1TVTimingTowerProps) {
  const [gapMode, setGapMode] = useState<'LEADER' | 'INTERVAL'>('LEADER')
  const [selectedLap, setSelectedLap] = useState<number>(Math.min(24, gp.laps))

  const rows = useMemo(() => {
    const compounds: TyreCompound[] = ['MEDIUM', 'HARD', 'SOFT', 'MEDIUM', 'HARD', 'SOFT']
    return classification.map((row, idx) => {
      const drv = drivers.find((d) => d.id === row.driverId)
      const compound = compounds[(idx + selectedLap) % compounds.length]
      const tyreAge = 4 + ((selectedLap + idx * 3) % 18)
      const pits = selectedLap > 22 ? (idx % 2 === 0 ? 2 : 1) : 1
      const lastLapSec = row.fastestLapSec + 0.6 + (idx * 0.14)
      const s1 = +(lastLapSec * 0.29).toFixed(3)
      const s2 = +(lastLapSec * 0.39).toFixed(3)
      const s3 = +(lastLapSec - s1 - s2).toFixed(3)
      const speedTrap = Math.round(316 + (drv?.dna.singleLap ?? 90) * 0.22 - (idx % 4) * 2)
      const interval =
        idx === 0
          ? 'INTERVAL'
          : `+${(0.42 + idx * 0.38 + ((selectedLap % 5) * 0.08)).toFixed(3)}s`
      const posDelta = row.grid - row.position
      const trackStatus: 'TRACK' | 'PIT' = selectedLap === 14 && idx % 3 === 1 ? 'PIT' : 'TRACK'

      return {
        ...row,
        compound,
        tyreAge,
        pits,
        lastLap: formatLapTime(lastLapSec),
        s1,
        s2,
        s3,
        speedTrap,
        interval,
        posDelta,
        trackStatus,
        minis: miniSectors(idx + selectedLap),
      }
    })
  }, [classification, drivers, selectedLap])

  const activeRow = rows.find((r) => r.driverId === selectedDriverId) ?? rows[0]

  return (
    <div className="surface-pitwall" style={{ padding: 16, borderRadius: 4, display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* F1 TV Header Strip */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div>
          <div className="section-kicker" style={{ color: 'var(--f1-red)' }}>
            F1 TV PITWALL TIMING TOWER // LAP {selectedLap} / {gp.laps}
          </div>
          <h2 className="page-title" style={{ fontSize: 21 }}>
            LIVE TIMING & MINI-SECTORS
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="brand-sub">LAP</span>
            <input
              type="range"
              min={1}
              max={gp.laps}
              value={selectedLap}
              onChange={(e) => setSelectedLap(Number(e.target.value))}
              style={{ width: 95, accentColor: 'var(--f1-red)' }}
            />
          </div>

          <button
            className={gapMode === 'LEADER' ? 'btn-primary' : 'btn-ghost'}
            style={{ padding: '4px 10px', fontSize: 10 }}
            onClick={() => setGapMode('LEADER')}
          >
            GAP LEADER
          </button>
          <button
            className={gapMode === 'INTERVAL' ? 'btn-primary' : 'btn-ghost'}
            style={{ padding: '4px 10px', fontSize: 10 }}
            onClick={() => setGapMode('INTERVAL')}
          >
            INTERVAL
          </button>
        </div>
      </div>

      {/* Timing Tower Rows */}
      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>POS</th>
              <th>Δ</th>
              <th>DRIVER</th>
              <th>STATUS</th>
              <th>TYRE</th>
              <th>{gapMode === 'LEADER' ? 'GAP' : 'INT'}</th>
              <th>LAST LAP</th>
              <th>MINI-SECTORS (S1 · S2 · S3)</th>
              <th>TRAP</th>
              <th style={{ textAlign: 'right' }}>PITS</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const isSel = r.driverId === activeRow?.driverId
              const tyreCol = COMPOUND_COLOR[r.compound]
              return (
                <tr
                  key={r.driverId}
                  onClick={() => onSelectDriver(r.driverId)}
                  style={{
                    cursor: 'pointer',
                    background: isSel ? 'rgba(0, 216, 232, 0.08)' : undefined,
                  }}
                >
                  <td className="font-mono-data" style={{ fontWeight: 700, width: 38 }}>
                    {r.position}
                  </td>
                  <td
                    className="font-mono-data"
                    style={{
                      fontSize: 10.5,
                      color:
                        r.posDelta > 0
                          ? 'var(--delta-green)'
                          : r.posDelta < 0
                            ? 'var(--f1-red)'
                            : 'var(--text-muted)',
                    }}
                  >
                    {r.posDelta > 0 ? `▲${r.posDelta}` : r.posDelta < 0 ? `▼${Math.abs(r.posDelta)}` : '—'}
                  </td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 4, height: 16, borderRadius: 1, background: r.color }} />
                      <b className="font-mono-data">{r.driverCode}</b>
                      <span style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{r.constructorName}</span>
                    </span>
                  </td>
                  <td>
                    <span
                      className="pill-badge"
                      style={{
                        fontSize: 9,
                        padding: '2px 7px',
                        color: r.trackStatus === 'PIT' ? 'var(--sector-amber)' : 'var(--delta-green)',
                        borderColor: r.trackStatus === 'PIT' ? 'var(--sector-amber)' : 'var(--border-hairline)',
                      }}
                    >
                      {r.trackStatus}
                    </span>
                  </td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span
                        className="font-mono-data"
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          border: `2px solid ${tyreCol}`,
                          color: tyreCol,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 9.5,
                          fontWeight: 700,
                        }}
                      >
                        {r.compound[0]}
                      </span>
                      <span className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                        {r.tyreAge}L
                      </span>
                    </span>
                  </td>
                  <td className="font-mono-data" style={{ color: r.position === 1 ? 'var(--sector-amber)' : 'var(--telemetry-cyan)' }}>
                    {gapMode === 'LEADER' ? r.gapToLeader : r.interval}
                  </td>
                  <td className="font-mono-data">{r.lastLap}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                      {r.minis.map((col, i) => (
                        <span
                          key={i}
                          style={{
                            width: 14,
                            height: 6,
                            borderRadius: 1,
                            background: col,
                            marginRight: i === 1 || i === 3 ? 4 : 0,
                          }}
                        />
                      ))}
                    </div>
                  </td>
                  <td className="font-mono-data" style={{ color: 'var(--text-secondary)' }}>
                    {r.speedTrap} km/h
                  </td>
                  <td className="font-mono-data" style={{ textAlign: 'right' }}>
                    {r.pits}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Selected Driver F1 TV Sector Split Footer */}
      {activeRow && (
        <div
          className="surface-brushed sector-footer-grid"
          style={{
            padding: '10px 14px',
            borderRadius: 3,
          }}
        >
          <div>
            <div className="brand-sub" style={{ color: activeRow.color }}>
              SELECTED CAR TELEMETRY
            </div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>
              {activeRow.driverCode} · {activeRow.driverName}
            </div>
          </div>
          <div>
            <div className="brand-sub">SECTOR 1</div>
            <div className="font-mono-data" style={{ fontSize: 14, fontWeight: 700, color: 'var(--delta-purple)' }}>
              {activeRow.s1.toFixed(3)}s
            </div>
          </div>
          <div>
            <div className="brand-sub">SECTOR 2</div>
            <div className="font-mono-data" style={{ fontSize: 14, fontWeight: 700, color: 'var(--delta-green)' }}>
              {activeRow.s2.toFixed(3)}s
            </div>
          </div>
          <div>
            <div className="brand-sub">SECTOR 3</div>
            <div className="font-mono-data" style={{ fontSize: 14, fontWeight: 700, color: 'var(--sector-amber)' }}>
              {activeRow.s3.toFixed(3)}s
            </div>
          </div>
          <div>
            <div className="brand-sub">SPEED TRAP</div>
            <div className="font-mono-data" style={{ fontSize: 14, fontWeight: 700, color: 'var(--telemetry-cyan)' }}>
              {activeRow.speedTrap} KM/H
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
