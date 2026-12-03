import { useMemo } from 'react'
import { TelemetryStack } from '../components/charts/TelemetryStack'
import { SectorHeatmap } from '../components/charts/SectorHeatmap'
import { AeroCar3DCanvas } from '../components/three/AeroCar3DCanvas'
import { generateSectorHeatmap, generateTelemetryLap } from '../data/mockF1Data'
import type { Driver, GrandPrix, UnitSettings } from '../types/f1'

interface TelemetryPageProps {
  gp: GrandPrix
  drivers: Driver[]
  driverA: Driver
  driverB: Driver
  onSelectDriverA: (id: string) => void
  onSelectDriverB: (id: string) => void
  settings: UnitSettings
}

export function TelemetryPage({
  gp,
  drivers,
  driverA,
  driverB,
  onSelectDriverA,
  onSelectDriverB,
  settings,
}: TelemetryPageProps) {
  const samplesA = useMemo(() => generateTelemetryLap(gp.id, driverA), [gp.id, driverA])
  const samplesB = useMemo(() => generateTelemetryLap(gp.id, driverB), [gp.id, driverB])
  const sectorCells = useMemo(
    () => generateSectorHeatmap(gp.id, [driverA, driverB, ...drivers.filter((d) => d.id !== driverA.id && d.id !== driverB.id).slice(0, 2)]),
    [gp.id, driverA, driverB, drivers]
  )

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
          <div className="section-kicker">SYNCHRONIZED MULTI-CHANNEL TRACE // {gp.circuit.toUpperCase()}</div>
          <h1 className="page-title">TELEMETRY ANALYSIS</h1>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <select className="ctrl-select" value={driverA.id} onChange={(e) => onSelectDriverA(e.target.value)}>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                A: {d.code} · {d.name}
              </option>
            ))}
          </select>
          <span className="font-mono-data" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            VS
          </span>
          <select className="ctrl-select" value={driverB.id} onChange={(e) => onSelectDriverB(e.target.value)}>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                B: {d.code} · {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Synchronized Telemetry Traces (Speed, Throttle, Brake, RPM, Gear) */}
      <TelemetryStack
        driverA={driverA}
        driverB={driverB}
        samplesA={samplesA}
        samplesB={samplesB}
        speedUnit={settings.speedUnit}
      />

      {/* Bottom Split: 3D Aero Zone Inspector + Sector Heatmap */}
      <div className="grid-2">
        <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
          <div className="section-kicker">INTERACTIVE CHASSIS TELEMETRY</div>
          <h2 className="page-title" style={{ fontSize: 20, marginBottom: 10 }}>
            3D AERO ZONE INSPECTOR ({driverA.code})
          </h2>
          <AeroCar3DCanvas driver={driverA} height={225} />
        </section>

        <section className="surface-pitwall" style={{ padding: 18, borderRadius: 4 }}>
          <div className="section-kicker">CORNER & SECTOR DELTA</div>
          <h2 className="page-title" style={{ fontSize: 20, marginBottom: 12 }}>
            SECTOR HEATMAP
          </h2>
          <SectorHeatmap cells={sectorCells} />
        </section>
      </div>
    </div>
  )
}
