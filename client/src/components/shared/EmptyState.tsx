interface Props {
  message: string
  hint?: string
}

export function EmptyState({ message, hint }: Props) {
  return (
    <div style={{ textAlign: 'center', padding: 48 }}>
      <p style={{ fontSize: 32, marginBottom: 12 }}>📭</p>
      <p style={{ fontSize: 16, fontWeight: 500, marginBottom: 4 }}>{message}</p>
      {hint && <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>{hint}</p>}
    </div>
  )
}
