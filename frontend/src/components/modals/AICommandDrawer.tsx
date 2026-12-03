import { useState } from 'react'
import { Sparkles, Send, X } from 'lucide-react'
import { answerAnalyticsQuery } from '../../data/mockF1Data'
import type { Driver, SeasonYear } from '../../types/f1'

interface AICommandDrawerProps {
  season: SeasonYear
  drivers: Driver[]
  onClose: () => void
}

const SAMPLE_PROMPTS = [
  "Compare Verstappen and Norris's average race pace and tyre degradation",
  'Compare Leclerc and Hamilton consistency and stint performance',
  'Predict optimal undercut window and race pace leader',
]

export function AICommandDrawer({ season, drivers, onClose }: AICommandDrawerProps) {
  const [query, setQuery] = useState(SAMPLE_PROMPTS[0])
  const [result, setResult] = useState(() => answerAnalyticsQuery(SAMPLE_PROMPTS[0], season, drivers))

  const runQuery = (text: string) => {
    setQuery(text)
    setResult(answerAnalyticsQuery(text, season, drivers))
  }

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div
        className="surface-brushed"
        style={{
          width: '100%',
          maxWidth: 440,
          height: '100%',
          padding: 22,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          borderLeft: '1px solid var(--border-machined)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="section-kicker" style={{ color: 'var(--telemetry-cyan)' }}>
              FUTURE SCOPE // ML & NL ANALYTICS
            </div>
            <h2 className="page-title" style={{ fontSize: 22 }}>
              PITWALL INTELLIGENCE
            </h2>
          </div>
          <button className="btn-ghost" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            runQuery(query)
          }}
          style={{ display: 'flex', gap: 8 }}
        >
          <input
            className="ctrl-input"
            style={{ flex: 1 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask about pace, tyre deg, or any driver..."
          />
          <button type="submit" className="btn-primary">
            <Send size={13} />
          </button>
        </form>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {SAMPLE_PROMPTS.map((p) => (
            <button
              key={p}
              className="pill-badge"
              style={{ cursor: 'pointer', textAlign: 'left', color: 'var(--text-secondary)' }}
              onClick={() => runQuery(p)}
            >
              <Sparkles size={10} color="var(--telemetry-cyan)" /> {p.slice(0, 38)}...
            </button>
          ))}
        </div>

        <div
          className="surface-pitwall"
          style={{ padding: 16, borderRadius: 4, borderLeft: '3px solid var(--telemetry-cyan)' }}
        >
          <div className="brand-sub" style={{ color: 'var(--telemetry-cyan)', marginBottom: 6 }}>
            {result.headline}
          </div>
          <p style={{ margin: '0 0 14px', fontSize: 12.5, color: 'var(--text-primary)', lineHeight: 1.55 }}>
            {result.summary}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {result.metrics.map((m) => (
              <div
                key={m.label}
                style={{
                  background: '#090B10',
                  padding: '8px 10px',
                  borderRadius: 3,
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div className="brand-sub">{m.label}</div>
                <div className="font-mono-data" style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>
                  {m.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-pitwall" style={{ padding: 14, borderRadius: 4, marginTop: 'auto' }}>
          <div className="brand-sub" style={{ color: 'var(--sector-amber)', marginBottom: 4 }}>
            ML PIPELINE READINESS
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
            UI architecture is pre-wired for Lap-Time Prediction, Pit-Stop Strategy Optimization, and
            Race Outcome Probability models. Any virtual drivers added to the grid are immediately
            queryable here.
          </div>
        </div>
      </div>
    </div>
  )
}
