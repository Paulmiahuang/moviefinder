import { useLocation, useNavigate } from 'react-router-dom'

const tabs = [
  { path: '/', label: '搜索', icon: '🔍' },
  { path: '/favorites', label: '收藏', icon: '❤️' },
  { path: '/history', label: '历史', icon: '🕐' },
]

export function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <nav
      style={{
        display: 'flex',
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'var(--color-bg)',
        borderTop: '1px solid var(--color-separator)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        zIndex: 100,
      }}
    >
      {tabs.map((tab) => {
        const active = location.pathname === tab.path
        return (
          <button
            key={tab.path}
            onClick={() => navigate(tab.path)}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              padding: '8px 0',
              background: 'transparent',
              color: active ? 'var(--color-accent)' : 'var(--color-text-secondary)',
              fontWeight: active ? 600 : 400,
              fontSize: 11,
              borderRadius: 0,
              minHeight: 50,
            }}
          >
            <span style={{ fontSize: 20 }}>{tab.icon}</span>
            {tab.label}
          </button>
        )
      })}
    </nav>
  )
}
