import { useMemo, useState } from 'react'
import type { Driver, TelemetrySample } from '../../types/f1'

interface TelemetryStackProps {
  driverA: Driver
  driverB: Driver
  samplesA: TelemetrySample[]
  samplesB: TelemetrySample[]
  speedUnit: 'kmh' | 'mph'
}

function toPolyline(
  samples: TelemetrySample[],
  accessor: (s: TelemetrySample) => number,
  minVal: number,
  maxVal: number,
  width: number,
  height: number
): string {
  if (!samples.length) return ''
  return samples
    .map((s, idx) => {
      const x = (idx / Math.max(1, samples.length - 1)) * width
      const norm = Math.max(0, Math.min(1, (accessor(s) - minVal) / (maxVal - minVal || 1)))
      const y = height - norm * (height - 10) - 5
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

export function TelemetryStack({
  driverA,
  driverB,
  samplesA,
  samplesB,
  speedUnit,
}: TelemetryStackProps) {
  const [hoverIdx, setHoverIdx] = useState<number>(Math.floor(samplesA.length * 0.42))
  const width = 880

  const convertSpeed = (kmh: number) => (speedUnit === 'mph' ? Math.round(kmh * 0.621371) : kmh)

  const curA = samplesA[hoverIdx] ?? samplesA[0]
  const curB = samplesB[hoverIdx] ?? samplesB[0]

  const channels = useMemo(() => {
    const toUnit = (kmh: number) => (speedUnit === 'mph' ? Math.round(kmh * 0.621371) : kmh)
    return [
      {
        id: 'speed',
        label: `SPEED (${speedUnit.toUpperCase()})`,
        height: 118,
        min: 60,
        max: 345,
        getVal: (s: TelemetrySample) => s.speedKmh,
        formatVal: (s: TelemetrySample) => `${toUnit(s.speedKmh)}`,
      },
      {
        id: 'throttle',
        label: 'THROTTLE (%)',
        height: 76,
        min: 0,
        max: 100,
        getVal: (s: TelemetrySample) => s.throttlePct,
        formatVal: (s: TelemetrySample) => `${s.throttlePct}%`,
      },
      {
        id: 'brake',
        label: 'BRAKE PRESSURE (%)',
        height: 68,
        min: 0,
        max: 100,
        getVal: (s: TelemetrySample) => s.brakePct,
        formatVal: (s: TelemetrySample) => `${s.brakePct}%`,
      },
      {
        id: 'rpm',
        label: 'ENGINE RPM',
        height: 76,
        min: 8000,
        max: 13200,
        getVal: (s: TelemetrySample) => s.rpm,
        formatVal: (s: TelemetrySample) => `${s.rpm.toLocaleString()}`,
      },
      {
        id: 'gear',
        label: 'GEAR (1–8)',
        height: 64,
        min: 1,
        max: 8,
        getVal: (s: TelemetrySample) => s.gear,
        formatVal: (s: TelemetrySample) => `G${s.gear}`,
      },
    ]
  }, [speedUnit])

  const crosshairX = (hoverIdx / Math.max(1, samplesA.length - 1)) * width

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Live Synchronized Cursor Readout Bar */}
      <div
        className="surface-brushed"
        style={{
          padding: '10px 14px',
          borderRadius: 3,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div className="font-mono-data" style={{ fontSize: 11 }}>
          <span style={{ color: 'var(--text-muted)' }}>LAP DISTANCE:</span>{' '}
          <b>{curA?.distanceM ?? 0} m</b>{' '}
          <span className="pill-badge" style={{ marginLeft: 8 }}>
            SECTOR {curA?.sector ?? 1}
          </span>
          {curA?.drs && (
            <span
              className="pill-badge"
              style={{ marginLeft: 6, color: 'var(--delta-green)', borderColor: 'var(--delta-green)' }}
            >
              DRS OPEN
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: 18, fontFamily: 'var(--font-mono)', fontSize: 11 }}>
          <span>
            <b style={{ color: driverA.color }}>{driverA.code}</b>: {convertSpeed(curA?.speedKmh ?? 0)}{' '}
            {speedUnit} · THR {curA?.throttlePct ?? 0}% · G{curA?.gear ?? 1}
          </span>
          <span>
            <b style={{ color: driverB.color }}>{driverB.code}</b>: {convertSpeed(curB?.speedKmh ?? 0)}{' '}
            {speedUnit} · THR {curB?.throttlePct ?? 0}% · G{curB?.gear ?? 1}
          </span>
        </div>
      </div>

      {/* Synchronized SVG Trace Channels */}
      {channels.map((ch) => {
        const ptsA = toPolyline(samplesA, ch.getVal, ch.min, ch.max, width, ch.height)
        const ptsB = toPolyline(samplesB, ch.getVal, ch.min, ch.max, width, ch.height)
        return (
          <div
            key={ch.id}
            className="surface-grid"
            style={{
              border: '1px solid var(--border-hairline)',
              borderRadius: 3,
              padding: '8px 12px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 4,
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
              }}
            >
              <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{ch.label}</span>
              <span style={{ display: 'flex', gap: 14 }}>
                <span style={{ color: driverA.color }}>
                  {driverA.code}: <b>{curA ? ch.formatVal(curA) : '—'}</b>
                </span>
                <span style={{ color: driverB.color }}>
                  {driverB.code}: <b>{curB ? ch.formatVal(curB) : '—'}</b>
                </span>
              </span>
            </div>

            <svg
              viewBox={`0 0 ${width} ${ch.height}`}
              style={{ width: '100%', height: ch.height, display: 'block', cursor: 'crosshair' }}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
                setHoverIdx(Math.round(frac * (samplesA.length - 1)))
              }}
            >
              {/* Sector divider lines */}
              <line
                x1={width * 0.33}
                y1={0}
                x2={width * 0.33}
                y2={ch.height}
                stroke="rgba(255,255,255,0.08)"
                strokeDasharray="3 4"
              />
              <line
                x1={width * 0.67}
                y1={0}
                x2={width * 0.67}
                y2={ch.height}
                stroke="rgba(255,255,255,0.08)"
                strokeDasharray="3 4"
              />

              <polyline
                fill="none"
                stroke={driverB.color}
                strokeWidth="2"
                strokeOpacity="0.82"
                points={ptsB}
              />
              <polyline fill="none" stroke={driverA.color} strokeWidth="2.4" points={ptsA} />

              {/* Synchronized Crosshair */}
              <line
                x1={crosshairX}
                y1={0}
                x2={crosshairX}
                y2={ch.height}
                stroke="#ffffff"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
            </svg>
          </div>
        )
      })}
    </div>
  )
}
