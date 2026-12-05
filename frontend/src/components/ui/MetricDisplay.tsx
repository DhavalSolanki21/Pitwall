interface MetricDisplayProps {
  label: string
  value: string | number
  detail?: string
  accent?: string
}

export function MetricDisplay({ label, value, detail, accent }: MetricDisplayProps) {
  return (
    <div
      className="surface-pitwall kpi-interactive"
      style={{
        padding: '14px 16px',
        borderTop: accent ? `2px solid ${accent}` : undefined,
      }}
    >
      <div className="brand-sub">{label}</div>
      <div
        className="font-display"
        style={{
          fontSize: 38,
          fontWeight: 800,
          lineHeight: 1.05,
          marginTop: 4,
          color: accent ?? 'var(--text-primary)',
        }}
      >
        {value}
      </div>
      {detail && (
        <div className="font-mono-data" style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>
          {detail}
        </div>
      )}
    </div>
  )
}
