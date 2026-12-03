import { RotateCcw, X } from 'lucide-react'
import type { UnitSettings } from '../../types/f1'

interface SettingsDrawerProps {
  settings: UnitSettings
  onChange: (next: UnitSettings) => void
  onReplayBoot: () => void
  onClose: () => void
}

export function SettingsDrawer({
  settings,
  onChange,
  onReplayBoot,
  onClose,
}: SettingsDrawerProps) {
  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div
        className="surface-brushed"
        style={{
          width: '100%',
          maxWidth: 360,
          height: '100%',
          padding: 22,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          borderLeft: '1px solid var(--border-machined)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="section-kicker">TERMINAL PREFERENCES</div>
            <h2 className="page-title" style={{ fontSize: 22 }}>
              PITWALL SETTINGS
            </h2>
          </div>
          <button className="btn-ghost" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div className="surface-pitwall" style={{ padding: 14, borderRadius: 3 }}>
          <div className="brand-sub" style={{ marginBottom: 8 }}>
            TELEMETRY SPEED UNIT
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {(['kmh', 'mph'] as const).map((unit) => (
              <button
                key={unit}
                className={settings.speedUnit === unit ? 'btn-primary' : 'btn-ghost'}
                style={{ justifyContent: 'center' }}
                onClick={() => onChange({ ...settings, speedUnit: unit })}
              >
                {unit.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="surface-pitwall" style={{ padding: 14, borderRadius: 3 }}>
          <div className="brand-sub" style={{ marginBottom: 8 }}>
            DATA TABLE DENSITY
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {(['comfortable', 'compact'] as const).map((d) => (
              <button
                key={d}
                className={settings.density === d ? 'btn-primary' : 'btn-ghost'}
                style={{ justifyContent: 'center' }}
                onClick={() => onChange({ ...settings, density: d })}
              >
                {d.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="surface-pitwall" style={{ padding: 14, borderRadius: 3 }}>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
            }}
          >
            <span className="font-mono-data" style={{ fontSize: 11 }}>
              ENGINEERING GRID BACKDROP
            </span>
            <input
              type="checkbox"
              checked={settings.showTelemetryGrid}
              onChange={(e) => onChange({ ...settings, showTelemetryGrid: e.target.checked })}
            />
          </label>
        </div>

        <button
          className="btn-ghost"
          style={{ justifyContent: 'center', marginTop: 'auto' }}
          onClick={() => {
            onClose()
            onReplayBoot()
          }}
        >
          <RotateCcw size={14} /> REPLAY F1 CAR CALIBRATION
        </button>
      </div>
    </div>
  )
}
