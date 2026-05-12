import { type ReactNode } from 'react'
import { Header } from './Header'
import { BottomNav } from './BottomNav'

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <main style={{ flex: 1, paddingBottom: 80 }}>{children}</main>
      <BottomNav />
    </div>
  )
}
