import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

interface F1BootLoaderProps {
  onComplete: () => void
  season: number
  gpName: string
}

const TEAM_STRIPES = [
  { name: 'McLaren', color: '#FF8000' },
  { name: 'Mercedes', color: '#00D2BE' },
  { name: 'Red Bull', color: '#3671C6' },
  { name: 'Ferrari', color: '#FBBF24' },
  { name: 'Williams', color: '#00A0DE' },
  { name: 'Racing Bulls', color: '#E2E8F0' },
  { name: 'Aston Martin', color: '#229971' },
  { name: 'Haas', color: '#DC2626' },
  { name: 'Audi', color: '#93C5FD' },
  { name: 'Alpine', color: '#F472B6' },
  { name: 'Cadillac', color: '#CBD5E1' },
]

export function F1BootLoader({ onComplete, season, gpName }: F1BootLoaderProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stripesRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [rpm, setRpm] = useState(3400)
  const [phaseLabel, setPhaseLabel] = useState('COMPOSING CONSTRUCTOR SPECTRUM')

  useEffect(() => {
    const phases = [
      'COMPOSING CONSTRUCTOR SPECTRUM',
      'PAINTING CHASSIS LIVERY & AERO',
      'SYNCING TELEMETRY & TYRE MODEL',
      'ENTERING PITWALL STUDIO',
    ]

    const obj = { pct: 0, rev: 3400 }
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

    if (stripesRef.current) {
      gsap.fromTo(
        stripesRef.current.children,
        { scaleY: 0, transformOrigin: 'bottom center' },
        { scaleY: 1, duration: 0.55, stagger: 0.035, ease: 'power3.out' }
      )
    }

    tl.to(obj, {
      pct: 100,
      rev: 12480,
      duration: 2.0,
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
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        backgroundColor: 'var(--bg-obsidian)',
      }}
    >
      <div style={{ width: '100%', maxWidth: 720 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-slash">P</div>
            <div>
              <div className="brand-title" style={{ fontSize: 19 }}>
                PITWALL <span style={{ color: 'var(--f1-red)' }}>F1</span>
              </div>
              <div className="brand-sub">
                {season} · {gpName.toUpperCase()}
              </div>
            </div>
          </div>

          <button className="btn-ghost" onClick={onComplete}>
            SKIP INTRO →
          </button>
        </div>

        {/* Reel-Inspired 11-Stripe Canvas + Left-to-Right F1 Car Paint Reveal */}
        <div
          className="surface-brushed"
          style={{
            position: 'relative',
            overflow: 'hidden',
            padding: 0,
          }}
        >
          <div
            ref={stripesRef}
            style={{
              position: 'relative',
              height: 220,
              display: 'grid',
              gridTemplateColumns: 'repeat(11, 1fr)',
              overflow: 'hidden',
            }}
          >
            {TEAM_STRIPES.map((t) => (
              <div
                key={t.name}
                style={{
                  background: t.color,
                  opacity: 0.88,
                  height: '100%',
                }}
              />
            ))}

            {/* Base Blueprint Sketch Car (Full Width, Right-Side Unpainted Look) */}
            <svg
              viewBox="0 0 720 180"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                padding: '18px 24px',
              }}
            >
              <line x1="25" y1="152" x2="695" y2="152" stroke="rgba(15,23,42,0.35)" strokeWidth="1.5" />
              {/* Rear Wing Sketch */}
              <path d="M56 66 L110 66 L114 96 L70 96 Z" fill="none" stroke="rgba(15,23,42,0.55)" strokeWidth="1.8" strokeDasharray="4 3" />
              {/* Chassis Sketch */}
              <path
                d="M110 92 L245 72 L340 82 L475 102 L615 122 L668 132 L652 140 L460 140 L145 136 Z"
                fill="rgba(255,255,255,0.22)"
                stroke="rgba(15,23,42,0.6)"
                strokeWidth="1.8"
                strokeDasharray="5 3"
              />
              {/* Halo Sketch */}
              <path d="M325 84 Q365 56 410 88" fill="none" stroke="rgba(15,23,42,0.6)" strokeWidth="2.2" strokeDasharray="4 3" />
              {/* Front Wing Sketch */}
              <path d="M605 126 L686 134 L686 142 L595 142 Z" fill="none" stroke="rgba(15,23,42,0.55)" strokeWidth="1.8" strokeDasharray="4 3" />
              {/* Wheels Sketch */}
              <circle cx="152" cy="126" r="28" fill="rgba(255,255,255,0.25)" stroke="rgba(15,23,42,0.65)" strokeWidth="2" strokeDasharray="5 3" />
              <circle cx="556" cy="128" r="26" fill="rgba(255,255,255,0.25)" stroke="rgba(15,23,42,0.65)" strokeWidth="2" strokeDasharray="5 3" />
            </svg>

            {/* Painted / Inked F1 Car Revealed Left-to-Right */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                clipPath: `inset(0 ${100 - progress}% 0 0)`,
              }}
            >
              <svg
                viewBox="0 0 720 180"
                style={{ width: '100%', height: '100%', padding: '18px 24px' }}
              >
                <line x1="25" y1="152" x2="695" y2="152" stroke="#0F172A" strokeWidth="2" />
                {/* Rear Wing Painted */}
                <path d="M56 66 L110 66 L114 96 L70 96 Z" fill="#111827" stroke="#0F172A" strokeWidth="2" />
                {/* Chassis Painted */}
                <path
                  d="M110 92 L245 72 L340 82 L475 102 L615 122 L668 132 L652 140 L460 140 L145 136 Z"
                  fill="#111827"
                  stroke="#0F172A"
                  strokeWidth="2.2"
                />
                {/* Livery Accent Stripe */}
                <path d="M165 114 L465 114 L590 130 L165 128 Z" fill="#F8FAFC" opacity="0.9" />
                {/* Halo */}
                <path d="M325 84 Q365 56 410 88" fill="none" stroke="#111827" strokeWidth="3.2" />
                {/* Front Wing */}
                <path d="M605 126 L686 134 L686 142 L595 142 Z" fill="#111827" stroke="#0F172A" strokeWidth="2" />
                {/* Rear & Front Pirelli Wheels */}
                <circle cx="152" cy="126" r="28" fill="#0F172A" stroke="#F8FAFC" strokeWidth="2.5" />
                <circle cx="152" cy="126" r="14" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
                <circle cx="556" cy="128" r="26" fill="#0F172A" stroke="#F8FAFC" strokeWidth="2.5" />
                <circle cx="556" cy="128" r="13" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
              </svg>
            </div>
          </div>

          <div
            className="grid-4"
            style={{
              gap: 10,
              padding: '16px 20px',
              borderTop: '1px solid var(--border-hairline)',
              background: 'var(--surface-card)',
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
              <div className="brand-sub">LIVERY REVEAL</div>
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
          <div style={{ height: 5, background: 'var(--bg-elevated)', borderRadius: 999, overflow: 'hidden' }}>
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #FF8000, #E10600, #00D2BE)',
                transition: 'width 0.08s linear',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
