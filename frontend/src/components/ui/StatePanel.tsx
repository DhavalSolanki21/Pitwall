import { AlertCircle, Inbox, Loader2 } from 'lucide-react'

interface StatePanelProps {
  kind: 'loading' | 'empty' | 'error'
  title: string
  description?: string
  onRetry?: () => void
}

export function StatePanel({ kind, title, description, onRetry }: StatePanelProps) {
  const Icon = kind === 'loading' ? Loader2 : kind === 'error' ? AlertCircle : Inbox
  const iconColor =
    kind === 'error'
      ? 'var(--f1-red)'
      : kind === 'loading'
        ? 'var(--telemetry-cyan)'
        : 'var(--text-muted)'

  return (
    <div
      className="surface-pitwall"
      style={{
        padding: 28,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 8,
      }}
    >
      <Icon size={22} color={iconColor} />
      <div style={{ fontWeight: 700, fontSize: 14 }}>{title}</div>
      {description && (
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', maxWidth: 420 }}>
          {description}
        </div>
      )}
      {onRetry && (
        <button className="btn-ghost" onClick={onRetry} style={{ marginTop: 6 }}>
          RETRY
        </button>
      )}
    </div>
  )
}
