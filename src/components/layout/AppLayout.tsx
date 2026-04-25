import type { JSX } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Outlet, useLocation } from 'react-router-dom'
import type { UserRole } from '../../lib/types'
import { Sidebar, MobileBottomNav } from './Sidebar'
import { PageTransition } from './PageTransition'

export interface AppLayoutProps {
  role: UserRole
}

export function AppLayout({ role }: AppLayoutProps): JSX.Element {
  const location = useLocation()

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <Sidebar role={role} />
      <main className="md:ml-[220px] min-h-screen bg-[#F5F7FA] p-4 md:p-6 pb-20 md:pb-6 overflow-x-hidden">
        <AnimatePresence mode="wait">
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </AnimatePresence>
      </main>
      <MobileBottomNav role={role} />
    </div>
  )
}
