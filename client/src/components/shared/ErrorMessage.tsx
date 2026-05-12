interface Props {
  message: string
  onRetry?: () => void
}

export function ErrorMessage({ message, onRetry }: Props) {
  return (
    <div style={{ textAlign: 'center', padding: 32 }}>
      <p style={{ fontSize: 15, color: 'var(--color-danger)', marginBottom: 12 }}>{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="secondary" style={{ fontSize: 14 }}>
          重试
        </button>
      )}
    </div>
  )
}
