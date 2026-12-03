import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { CONSTRUCTORS, GRAND_PRIX_LIST } from '../../data/mockF1Data'
import type { Driver, NavPage } from '../../types/f1'

interface GlobalSearchModalProps {
  drivers: Driver[]
  onClose: () => void
  onSelectDriver: (driverId: string) => void
  onSelectGP: (gpId: string) => void
  onNavigate: (page: NavPage) => void
}

export function GlobalSearchModal({
  drivers,
  onClose,
  onSelectDriver,
  onSelectGP,
  onNavigate,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const driverMatches = drivers
      .filter(
        (d) =>
          !q ||
          d.name.toLowerCase().includes(q) ||
          d.code.toLowerCase().includes(q) ||
          d.nationality.toLowerCase().includes(q)
      )
      .slice(0, 5)
    const gpMatches = GRAND_PRIX_LIST.filter(
      (g) => !q || g.name.toLowerCase().includes(q) || g.circuit.toLowerCase().includes(q)
    ).slice(0, 4)
    const constructorMatches = CONSTRUCTORS.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.shortName.toLowerCase().includes(q)
    ).slice(0, 4)
    return { driverMatches, gpMatches, constructorMatches }
  }, [query, drivers])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="surface-brushed"
        style={{ width: '100%', maxWidth: 580, borderRadius: 4, overflow: 'hidden' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '12px 16px',
            borderBottom: '1px solid var(--border-machined)',
          }}
        >
          <Search size={16} color="var(--telemetry-cyan)" />
          <input
            autoFocus
            className="ctrl-input"
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              fontSize: 13,
              padding: 0,
            }}
            placeholder="Search drivers, Grands Prix, constructors..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn-ghost" onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        <div style={{ padding: 14, maxHeight: 420, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <div className="brand-sub" style={{ marginBottom: 6 }}>
              DRIVERS ({results.driverMatches.length})
            </div>
            {results.driverMatches.map((d) => (
              <button
                key={d.id}
                className="nav-btn"
                onClick={() => {
                  onSelectDriver(d.id)
                  onNavigate('driver')
                  onClose()
                }}
                style={{ justifyContent: 'space-between' }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, background: d.color }} />
                  <b>{d.code}</b> — {d.name}
                  {d.isCustom && (
                    <span className="pill-badge" style={{ fontSize: 9, color: 'var(--delta-purple)' }}>
                      VIRTUAL
                    </span>
                  )}
                </span>
                <span className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  CAR #{d.number}
                </span>
              </button>
            ))}
          </div>

          <div>
            <div className="brand-sub" style={{ marginBottom: 6 }}>
              GRANDS PRIX ({results.gpMatches.length})
            </div>
            {results.gpMatches.map((g) => (
              <button
                key={g.id}
                className="nav-btn"
                onClick={() => {
                  onSelectGP(g.id)
                  onNavigate('race')
                  onClose()
                }}
                style={{ justifyContent: 'space-between' }}
              >
                <span>
                  <b>R{g.round}</b> {g.name}
                </span>
                <span className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  {g.circuit}
                </span>
              </button>
            ))}
          </div>

          <div>
            <div className="brand-sub" style={{ marginBottom: 6 }}>
              CONSTRUCTORS ({results.constructorMatches.length})
            </div>
            {results.constructorMatches.map((c) => (
              <button
                key={c.id}
                className="nav-btn"
                onClick={() => {
                  onNavigate('constructor')
                  onClose()
                }}
                style={{ justifyContent: 'space-between' }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, background: c.color }} />
                  {c.name}
                </span>
                <span className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  {c.powerUnit}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
