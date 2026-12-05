import type { TyreCompound, TyreStint } from '../../types/f1'

interface TyreStintTimelineProps {
  stints: TyreStint[]
  totalLaps: number
}

const COMPOUND_COLORS: Record<TyreCompound, string> = {
  SOFT: '#E10600',
  MEDIUM: '#F6C915',
  HARD: '#E8EAED',
  INTER: '#22C55E',
  WET: '#3B82F6',
}

export function TyreStintTimeline({ stints, totalLaps }: TyreStintTimelineProps) {
  const drivers = Array.from(new Set(stints.map((s) => s.driverCode)))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {drivers.map((code) => {
        const driverStints = stints.filter((s) => s.driverCode === code)
        return (
          <div
            key={code}
            style={{
              display: 'grid',
              gridTemplateColumns: '64px 1fr 78px',
              gap: 10,
              alignItems: 'center',
            }}
          >
            <span className="font-mono-data" style={{ fontWeight: 700, fontSize: 12 }}>
              {code}
            </span>
            <div
              style={{
                display: 'flex',
                gap: 3,
                height: 24,
                background: 'var(--surface-subtle)',
                padding: 2,
                borderRadius: 3,
                border: '1px solid var(--border-hairline)',
              }}
            >
              {driverStints.map((st) => {
                const len = st.endLap - st.startLap + 1
                const pct = (len / totalLaps) * 100
                const col = COMPOUND_COLORS[st.compound]
                return (
                  <div
                    key={`${st.driverCode}-${st.stintNumber}`}
                    title={`${st.compound} · Laps ${st.startLap}–${st.endLap} (${len} laps) · Avg ${st.avgPaceSec}s`}
                    style={{
                      width: `${pct}%`,
                      background: col,
                      color: st.compound === 'HARD' || st.compound === 'MEDIUM' ? '#090B0F' : '#fff',
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 9.5,
                      fontWeight: 700,
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {st.compound[0]} · {len}L
                  </div>
                )
              })}
            </div>
            <span
              className="font-mono-data"
              style={{ fontSize: 10, color: 'var(--text-secondary)', textAlign: 'right' }}
            >
              {driverStints.length - 1} STOP{driverStints.length - 1 === 1 ? '' : 'S'}
            </span>
          </div>
        )
      })}
    </div>
  )
}
