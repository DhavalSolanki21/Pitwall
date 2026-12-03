import { useState } from 'react'
import { X, UserPlus } from 'lucide-react'
import { CONSTRUCTORS } from '../../data/mockF1Data'
import type { CustomDriverInput } from '../../types/f1'

interface AddDriverModalProps {
  onClose: () => void
  onCreate: (input: CustomDriverInput) => void
}

const COLORS = ['#A855F7', '#00E5EF', '#F6C915', '#E10600', '#22C55E', '#FF8000']

export function AddDriverModal({ onClose, onCreate }: AddDriverModalProps) {
  const [form, setForm] = useState<CustomDriverInput>({
    name: '',
    code: '',
    number: 27,
    nationality: 'GBR',
    constructorId: CONSTRUCTORS[0].id,
    color: COLORS[0],
    singleLap: 92,
    raceStint: 91,
    tyreLife: 90,
    wetWeather: 88,
    racecraft: 90,
    consistency: 91,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return
    const autoCode =
      form.code.trim() || form.name.trim().replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase()
    onCreate({ ...form, code: autoCode })
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="surface-brushed"
        style={{ width: '100%', maxWidth: 540, padding: 22, borderRadius: 4 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <div>
            <div className="section-kicker">VIRTUAL DRIVER INJECTION</div>
            <h2 className="page-title" style={{ fontSize: 22 }}>
              ADD VIRTUAL DRIVER TO GRID
            </h2>
          </div>
          <button className="btn-ghost" onClick={onClose} aria-label="Close">
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="grid-2" style={{ gap: 10 }}>
            <div>
              <label className="brand-sub" style={{ display: 'block', marginBottom: 4 }}>
                DRIVER FULL NAME *
              </label>
              <input
                className="ctrl-input"
                style={{ width: '100%' }}
                placeholder="e.g. Kimi Antonelli"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div>
                <label className="brand-sub" style={{ display: 'block', marginBottom: 4 }}>
                  3-LETTER CODE
                </label>
                <input
                  className="ctrl-input"
                  style={{ width: '100%', textTransform: 'uppercase' }}
                  maxLength={3}
                  placeholder="ANT"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                />
              </div>
              <div>
                <label className="brand-sub" style={{ display: 'block', marginBottom: 4 }}>
                  CAR NO.
                </label>
                <input
                  type="number"
                  className="ctrl-input"
                  style={{ width: '100%' }}
                  min={1}
                  max={99}
                  value={form.number}
                  onChange={(e) => setForm({ ...form, number: Number(e.target.value) })}
                />
              </div>
            </div>
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            <div>
              <label className="brand-sub" style={{ display: 'block', marginBottom: 4 }}>
                CONSTRUCTOR
              </label>
              <select
                className="ctrl-select"
                style={{ width: '100%' }}
                value={form.constructorId}
                onChange={(e) => setForm({ ...form, constructorId: e.target.value })}
              >
                {CONSTRUCTORS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.shortName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="brand-sub" style={{ display: 'block', marginBottom: 4 }}>
                TELEMETRY TRACE COLOR
              </label>
              <div style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
                {COLORS.map((col) => (
                  <button
                    type="button"
                    key={col}
                    onClick={() => setForm({ ...form, color: col })}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 3,
                      background: col,
                      border: form.color === col ? '2px solid #fff' : '1px solid transparent',
                      cursor: 'pointer',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div
            className="surface-pitwall"
            style={{ padding: 12, borderRadius: 3, display: 'flex', flexDirection: 'column', gap: 10 }}
          >
            <div className="brand-sub" style={{ color: 'var(--telemetry-cyan)' }}>
              PERFORMANCE DNA & PACE MODELING
            </div>
            {(
              [
                ['singleLap', 'SINGLE-LAP QUALI PACE'],
                ['raceStint', 'RACE STINT PACE'],
                ['tyreLife', 'TYRE PRESERVATION'],
                ['wetWeather', 'WET WEATHER SKILL'],
                ['racecraft', 'OVERTAKING / RACECRAFT'],
                ['consistency', 'LAP CONSISTENCY'],
              ] as const
            ).map(([key, label]) => (
              <div
                key={key}
                style={{ display: 'grid', gridTemplateColumns: '165px 1fr 38px', gap: 10, alignItems: 'center' }}
              >
                <span className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                  {label}
                </span>
                <input
                  type="range"
                  min={65}
                  max={99}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })}
                  style={{ accentColor: form.color }}
                />
                <span className="font-mono-data" style={{ fontSize: 11, fontWeight: 700, textAlign: 'right' }}>
                  {form[key]}
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
            <button type="button" className="btn-ghost" onClick={onClose}>
              CANCEL
            </button>
            <button type="submit" className="btn-primary">
              <UserPlus size={14} /> INJECT INTO LIVE GRID
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
