import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export function Header() {
  const { user, logout } = useAuth()

  return (
    <header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 16px',
        borderBottom: '1px solid var(--color-separator)',
        background: 'var(--color-bg)',
      }}
    >
      <Link to="/" style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-text)', textDecoration: 'none' }}>
        电影雷达
      </Link>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        {user ? (
          <>
            <span style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>{user.email}</span>
            <button
              onClick={logout}
              className="secondary"
              style={{ padding: '6px 12px', fontSize: 13, minHeight: 32 }}
            >
              退出
            </button>
          </>
        ) : (
          <Link
            to="/login"
            style={{ fontSize: 15, color: 'var(--color-accent)', padding: '6px 12px' }}
          >
            登录
          </Link>
        )}
      </div>
    </header>
  )
}
