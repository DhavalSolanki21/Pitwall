import { useMemo, useState } from 'react'
import { TelemetryStack } from '../components/charts/TelemetryStack'
import { SectorHeatmap } from '../components/charts/SectorHeatmap'
import { AeroCar3DCanvas } from '../components/three/AeroCar3DCanvas'
import { Circuit3DCanvas } from '../components/three/Circuit3DCanvas'
import { ChartFrame } from '../components/ui/ChartFrame'
import { PageHeader } from '../components/ui/PageHeader'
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
  const [selectedLap, setSelectedLap] = useState<number>(18)

  const samplesA = useMemo(() => generateTelemetryLap(gp.id, driverA), [gp.id, driverA])
  const samplesB = useMemo(() => generateTelemetryLap(gp.id, driverB), [gp.id, driverB])
  const sectorCells = useMemo(
    () =>
      generateSectorHeatmap(gp.id, [
        driverA,
        driverB,
        ...drivers.filter((d) => d.id !== driverA.id && d.id !== driverB.id).slice(0, 2),
      ]),
    [gp.id, driverA, driverB, drivers]
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Telemetry Workstation"
        subtitle={`${gp.circuit} · Lap ${Math.min(selectedLap, gp.laps)}/${gp.laps} · Synchronized channels (${settings.speedUnit.toUpperCase()})`}
        actions={
          <>
            <select
              className="ctrl-select"
              aria-label="Select lap"
              value={Math.min(selectedLap, gp.laps)}
              onChange={(e) => setSelectedLap(Number(e.target.value))}
            >
              {Array.from({ length: Math.min(24, gp.laps) }, (_, i) => i + 1).map((lap) => (
                <option key={lap} value={lap}>
                  LAP {lap}
                </option>
              ))}
            </select>

            <select
              className="ctrl-select"
              aria-label="Primary telemetry driver"
              value={driverA.id}
              onChange={(e) => onSelectDriverA(e.target.value)}
            >
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  A: {d.code} · {d.name}
                </option>
              ))}
            </select>
            <span className="font-mono-data" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              VS
            </span>
            <select
              className="ctrl-select"
              aria-label="Comparison telemetry driver"
              value={driverB.id}
              onChange={(e) => onSelectDriverB(e.target.value)}
            >
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  B: {d.code} · {d.name}
                </option>
              ))}
            </select>
          </>
        }
      />

      {/* Synchronized Telemetry Traces with Playback */}
      <TelemetryStack
        driverA={driverA}
        driverB={driverB}
        samplesA={samplesA}
        samplesB={samplesB}
        speedUnit={settings.speedUnit}
      />

      {/* Circuit Reference + 3D Aero Zone Inspector + Sector Heatmap */}
      <div className="grid-2">
        <ChartFrame
          title={`3D Aero Inspector (${driverA.code})`}
          meta="Click wings, floor, power unit or DRS to inspect downforce & brake temps"
        >
          <AeroCar3DCanvas driver={driverA} height={225} />
        </ChartFrame>

        <ChartFrame
          title="Circuit Reference & Sector Delta"
          meta={`${gp.circuit} · ${gp.trackLengthKm} km`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="surface-grid" style={{ borderRadius: 10, border: '1px solid var(--border-hairline)' }}>
              <Circuit3DCanvas gp={gp} height={185} />
            </div>
            <SectorHeatmap cells={sectorCells} />
          </div>
        </ChartFrame>
      </div>
    </div>
  )
}
