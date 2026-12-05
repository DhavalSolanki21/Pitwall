export function DriverBadge({
  code,
  name,
  color,
  isCustom,
}: {
  code: string
  name?: string
  color: string
  isCustom?: boolean
}) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <span style={{ width: 3, height: 15, borderRadius: 2, background: color, flexShrink: 0 }} />
      <b className="font-mono-data">{code}</b>
      {name && <span style={{ color: 'var(--text-primary)' }}>{name}</span>}
      {isCustom && (
        <span className="pill-badge" style={{ fontSize: 9, color: 'var(--delta-purple)' }}>
          VIRTUAL
        </span>
      )}
    </span>
  )
}

export function TeamBadge({ name, color }: { name: string; color: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
      <span style={{ width: 8, height: 8, borderRadius: 2, background: color, flexShrink: 0 }} />
      <span>{name}</span>
    </span>
  )
}
