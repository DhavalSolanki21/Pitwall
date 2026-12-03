import type { SectorCell } from '../../types/f1'

interface SectorHeatmapProps {
  cells: SectorCell[]
}

const STATUS_STYLE = {
  purple: { bg: 'rgba(168, 85, 247, 0.22)', border: '#A855F7', text: '#E9D5FF' },
  green: { bg: 'rgba(34, 197, 94, 0.16)', border: '#22C55E', text: '#BBF7D0' },
  amber: { bg: 'rgba(246, 201, 21, 0.14)', border: '#F6C915', text: '#FEF08A' },
}

export function SectorHeatmap({ cells }: SectorHeatmapProps) {
  const drivers = Array.from(new Set(cells.map((c) => c.driverCode)))
  const sectors = ['SECTOR 1', 'SECTOR 2', 'SECTOR 3']

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '76px repeat(3, 1fr)',
          gap: 6,
          fontFamily: 'var(--font-mono)',
          fontSize: 10,
          color: 'var(--text-muted)',
        }}
      >
        <span>DRIVER</span>
        {sectors.map((s) => (
          <span key={s} style={{ textAlign: 'center' }}>
            {s}
          </span>
        ))}
      </div>

      {drivers.map((code) => (
        <div
          key={code}
          style={{
            display: 'grid',
            gridTemplateColumns: '76px repeat(3, 1fr)',
            gap: 6,
            alignItems: 'center',
          }}
        >
          <span className="font-mono-data" style={{ fontWeight: 700, fontSize: 12 }}>
            {code}
          </span>
          {sectors.map((sec) => {
            const cell = cells.find((c) => c.driverCode === code && c.sector === sec)
            if (!cell) return <div key={sec} />
            const st = STATUS_STYLE[cell.status]
            return (
              <div
                key={sec}
                style={{
                  background: st.bg,
                  border: `1px solid ${st.border}`,
                  borderRadius: 3,
                  padding: '8px 10px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                }}
              >
                <span style={{ color: st.text, fontWeight: 700 }}>
                  {cell.deltaSec > 0 ? `+${cell.deltaSec.toFixed(3)}s` : `${cell.deltaSec.toFixed(3)}s`}
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: 10 }}>
                  {cell.speedKmh} km/h
                </span>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
