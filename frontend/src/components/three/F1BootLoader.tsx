import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

interface F1BootLoaderProps {
  onComplete: () => void
  season: number
  gpName: string
}

export function F1BootLoader({ onComplete, season, gpName }: F1BootLoaderProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const scanLineRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [rpm, setRpm] = useState(3200)
  const [phaseLabel, setPhaseLabel] = useState('INITIALIZING TELEMETRY BUS')

  useEffect(() => {
    const phases = [
      'INITIALIZING TELEMETRY BUS',
      'CALIBRATING AERO & RIDE HEIGHT SENSORS',
      'SYNCING TYRE THERMAL MODEL',
      'LOADING PITWALL INTELLIGENCE',
    ]

    const obj = { pct: 0, rev: 3200 }
    const tl = gsap.timeline({
      onComplete: () => {
        if (containerRef.current) {
          gsap.to(containerRef.current, {
            opacity: 0,
            duration: 0.35,
            ease: 'power2.out',
            onComplete,
          })
        } else {
          onComplete()
        }
      },
    })

    if (scanLineRef.current) {
      gsap.fromTo(
        scanLineRef.current,
        { xPercent: -10 },
        { xPercent: 110, duration: 1.4, repeat: -1, ease: 'power1.inOut' }
      )
    }

    tl.to(obj, {
      pct: 100,
      rev: 12450,
      duration: 1.9,
      ease: 'power2.inOut',
      onUpdate: () => {
        const p = Math.round(obj.pct)
        setProgress(p)
        setRpm(Math.round(obj.rev))
        const idx = Math.min(3, Math.floor((p / 100) * 4))
        setPhaseLabel(phases[idx])
      },
    })

    return () => {
      tl.kill()
    }
  }, [onComplete])

  return (
    <div
      ref={containerRef}
      className="surface-grid"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        backgroundColor: '#060709',
      }}
    >
      <div style={{ width: '100%', maxWidth: 680 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-slash">A</div>
            <div>
              <div className="brand-title" style={{ fontSize: 18 }}>
                APEXIQ <span style={{ color: 'var(--f1-red)' }}>PITWALL</span>
              </div>
              <div className="brand-sub">
                {season} // {gpName.toUpperCase()}
              </div>
            </div>
          </div>

          <button className="btn-ghost" onClick={onComplete}>
            SKIP CALIBRATION →
          </button>
        </div>

        {/* Interactive F1 Car Aero Scan Silhouette */}
        <div
          className="surface-brushed"
          style={{
            position: 'relative',
            padding: '28px 24px',
            overflow: 'hidden',
            borderRadius: 4,
          }}
        >
          <div
            ref={scanLineRef}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: 80,
              background:
                'linear-gradient(90deg, transparent, rgba(0, 229, 239, 0.16), transparent)',
              pointerEvents: 'none',
            }}
          />

          <svg
            viewBox="0 0 720 180"
            style={{ width: '100%', height: 'auto', display: 'block' }}
          >
            {/* Reference baseline */}
            <line x1="20" y1="150" x2="700" y2="150" stroke="rgba(255,255,255,0.12)" strokeDasharray="4 4" />
            {/* Rear Wing */}
            <path d="M55 68 L108 68 L112 95 L68 95 Z" fill="none" stroke="#E10600" strokeWidth="2.2" />
            {/* Engine Cover & Shark Fin */}
            <path
              d="M110 92 L245 72 L340 82 L475 102 L615 122 L665 130 L650 138 L460 138 L145 135 Z"
              fill="rgba(255,255,255,0.03)"
              stroke="#F1F3F5"
              strokeWidth="1.8"
            />
            {/* Halo */}
            <path d="M325 84 Q365 56 410 88" fill="none" stroke="#00E5EF" strokeWidth="2.5" />
            {/* Front Wing */}
            <path d="M605 126 L685 134 L685 142 L595 142 Z" fill="none" stroke="#F6C915" strokeWidth="2" />
            {/* Rear Wheel */}
            <circle cx="152" cy="126" r="28" fill="#0B0D12" stroke="#E10600" strokeWidth="2.5" />
            <circle cx="152" cy="126" r="14" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
            {/* Front Wheel */}
            <circle cx="556" cy="128" r="26" fill="#0B0D12" stroke="#00E5EF" strokeWidth="2.5" />
            <circle cx="556" cy="128" r="13" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
            {/* Aero Flow Streamlines */}
            <path
              d="M690 98 Q520 80 360 66 T90 62"
              fill="none"
              stroke="rgba(0,229,239,0.45)"
              strokeWidth="1.2"
              strokeDasharray="6 6"
            />
            <path
              d="M690 116 Q540 108 380 96 T115 88"
              fill="none"
              stroke="rgba(225,6,0,0.45)"
              strokeWidth="1.2"
              strokeDasharray="5 5"
            />
          </svg>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 10,
              marginTop: 18,
              paddingTop: 14,
              borderTop: '1px solid var(--border-hairline)',
            }}
          >
            <div>
              <div className="brand-sub">PU ENGINE RPM</div>
              <div className="font-mono-data" style={{ fontSize: 18, fontWeight: 700, color: 'var(--sector-amber)' }}>
                {rpm.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="brand-sub">ERS DEPLOYMENT</div>
              <div className="font-mono-data" style={{ fontSize: 18, fontWeight: 700, color: 'var(--telemetry-cyan)' }}>
                98.4%
              </div>
            </div>
            <div>
              <div className="brand-sub">TYRE CORE TEMP</div>
              <div className="font-mono-data" style={{ fontSize: 18, fontWeight: 700, color: 'var(--delta-green)' }}>
                101.2°C
              </div>
            </div>
            <div>
              <div className="brand-sub">CALIBRATION</div>
              <div className="font-mono-data" style={{ fontSize: 18, fontWeight: 700 }}>
                {progress}%
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div style={{ marginTop: 14 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              color: 'var(--text-secondary)',
              marginBottom: 6,
            }}
          >
            <span>{phaseLabel}</span>
            <span>{progress}%</span>
          </div>
          <div style={{ height: 4, background: '#171B24', borderRadius: 2, overflow: 'hidden' }}>
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                background: 'linear-gradient(90deg, var(--f1-red), var(--telemetry-cyan))',
                transition: 'width 0.08s linear',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
