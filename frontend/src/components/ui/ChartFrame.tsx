import type { ReactNode } from 'react'

interface ChartFrameProps {
  title: string
  meta?: string
  action?: ReactNode
  children: ReactNode
  variant?: 'card' | 'editorial'
}

export function ChartFrame({
  title,
  meta,
  action,
  children,
  variant = 'card',
}: ChartFrameProps) {
  return (
    <section
      className={variant === 'editorial' ? 'surface-editorial' : 'surface-pitwall'}
      style={variant === 'card' ? { padding: 18 } : undefined}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: 10,
          marginBottom: 12,
        }}
      >
        <div>
          <h2 className="page-title" style={{ fontSize: 20 }}>
            {title}
          </h2>
          {meta && (
            <div className="font-mono-data" style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 2 }}>
              {meta}
            </div>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
