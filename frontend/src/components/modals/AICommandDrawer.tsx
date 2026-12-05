import { useMemo, useState } from 'react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Send, Sparkles, X } from 'lucide-react'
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

  const supportingChart = useMemo(() => {
    const q = query.toLowerCase()
    const matched = drivers.filter(
      (d) => q.includes(d.name.toLowerCase()) || q.includes(d.code.toLowerCase())
    )
    const list = matched.length >= 2 ? matched.slice(0, 4) : [...drivers].slice(0, 4)
    return list.map((d) => ({
      code: d.code,
      racePace: d.dna.raceStint,
      tyreLife: d.dna.tyreLife,
    }))
  }, [query, drivers])

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div
        className="surface-brushed"
        style={{
          width: '100%',
          maxWidth: 460,
          height: '100%',
          padding: 22,
          borderRadius: 0,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          borderLeft: '1px solid var(--border-machined)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 className="page-title" style={{ fontSize: 22 }}>
              Pitwall AI Intelligence
            </h2>
            <div className="font-mono-data" style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
              Natural-language telemetry & strategy assistant ({season})
            </div>
          </div>
          <button className="btn-ghost" onClick={onClose} aria-label="Close AI assistant">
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
          <button type="submit" className="btn-primary" aria-label="Run query">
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

        {/* Factual / Dataset Metrics */}
        <div className="surface-pitwall" style={{ padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="brand-sub" style={{ color: 'var(--delta-green)' }}>
              Observed Dataset Metrics
            </span>
            <span className="pill-badge" style={{ fontSize: 9, color: 'var(--delta-green)' }}>
              FACTUAL / MOCK FIXTURE
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {result.metrics.map((m) => (
              <div
                key={m.label}
                style={{
                  background: 'var(--surface-subtle)',
                  padding: '8px 10px',
                  borderRadius: 6,
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div className="brand-sub">{m.label}</div>
                <div className="font-mono-data" style={{ fontSize: 12.5, fontWeight: 700, marginTop: 2 }}>
                  {m.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Supporting Chart */}
        <div className="surface-pitwall" style={{ padding: 14 }}>
          <div className="brand-sub" style={{ marginBottom: 8 }}>
            Supporting Pace vs Tyre Preservation Index
          </div>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={supportingChart}>
              <XAxis dataKey="code" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
              <YAxis domain={[70, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  background: 'var(--surface-card)',
                  border: '1px solid var(--border-machined)',
                  color: 'var(--text-primary)',
                  fontSize: 11,
                }}
              />
              <Bar dataKey="racePace" name="Race Pace" fill="#E10600" radius={[3, 3, 0, 0]} />
              <Bar dataKey="tyreLife" name="Tyre Life" fill="#00D8E8" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Analytical / Predicted Projection */}
        <div className="surface-pitwall" style={{ padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span className="brand-sub" style={{ color: 'var(--sector-amber)' }}>
              Model Projection & Synthesis
            </span>
            <span className="pill-badge" style={{ fontSize: 9, color: 'var(--sector-amber)' }}>
              PREDICTION
            </span>
          </div>
          <div style={{ fontWeight: 700, fontSize: 12.5, marginBottom: 6 }}>{result.headline}</div>
          <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            {result.summary}
          </p>
        </div>
      </div>
    </div>
  )
}
