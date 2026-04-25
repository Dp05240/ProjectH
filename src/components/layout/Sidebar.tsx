import { useState } from 'react'
import type { JSX } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  Building2,
  ClipboardList,
  Wrench,
  Users,
  HardHat,
  ChevronDown,
  ChevronRight,
  ScanLine,
  PlusSquare,
  LogOut,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { UserRole } from '../../lib/types'
import { useAuth } from '../../hooks/useAuth'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

interface NavGroup {
  label: string
  icon: LucideIcon
  children: NavItem[]
}

type NavEntry = NavItem | NavGroup

function isGroup(entry: NavEntry): entry is NavGroup {
  return 'children' in entry
}

const pmNav: NavEntry[] = [
  { to: '/pm/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/pm/properties', label: 'Properties', icon: Building2 },
  { to: '/pm/plos', label: 'PLOs', icon: ClipboardList },
  { to: '/pm/work-orders', label: 'Work Orders', icon: Wrench },
  {
    label: 'Users',
    icon: Users,
    children: [
      { to: '/pm/users/inspectors', label: 'Inspectors', icon: Users },
      { to: '/pm/users/contractors', label: 'Contractors', icon: HardHat },
    ],
  },
]

const inspectorNav: NavEntry[] = [
  { to: '/inspector/dashboard', label: 'My Jobs', icon: LayoutDashboard },
  { to: '/inspector/plos/new', label: 'New PLO', icon: PlusSquare },
  { to: '/scan', label: 'Scan QR', icon: ScanLine },
]

const contractorNav: NavEntry[] = [
  { to: '/contractor/dashboard', label: 'My Dashboard', icon: LayoutDashboard },
  { to: '/contractor/work-orders', label: 'Work Orders', icon: Wrench },
  { to: '/scan', label: 'Scan QR', icon: ScanLine },
]

function getNavForRole(role: UserRole): NavEntry[] {
  switch (role) {
    case 'property_manager': return pmNav
    case 'inspector': return inspectorNav
    case 'contractor': return contractorNav
    default: return []
  }
}

export interface SidebarProps {
  role: UserRole
}

export function Sidebar({ role }: SidebarProps): JSX.Element {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({ Users: true })

  const toggleGroup = (label: string): void => {
    setExpandedGroups((prev) => ({ ...prev, [label]: !prev[label] }))
  }

  const handleLogout = async (): Promise<void> => {
    await signOut()
    navigate('/login')
  }

  const items = getNavForRole(role)

  return (
    <aside className="hidden md:flex fixed left-0 top-0 h-screen w-[220px] bg-[#0F172A] flex-col text-[#94A3B8]">
      <div className="px-5 py-5">
        <div className="text-base font-semibold text-white">
          Project<span className="text-[#2563EB]">{'{H}'}</span>C
        </div>
      </div>

      <nav className="flex-1 px-2 py-2 space-y-0.5 overflow-y-auto">
        {items.map((entry) => {
          if (isGroup(entry)) {
            const expanded = expandedGroups[entry.label] ?? false
            const Icon = entry.icon
            const Chevron = expanded ? ChevronDown : ChevronRight
            return (
              <div key={entry.label}>
                <button
                  type="button"
                  onClick={() => toggleGroup(entry.label)}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm rounded-md text-[#94A3B8] hover:bg-[#1E293B] hover:text-white transition-colors"
                >
                  <motion.span
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.12, ease: 'easeOut' }}
                    className="flex items-center origin-left"
                  >
                    <Icon size={16} className="mr-3" />
                    {entry.label}
                  </motion.span>
                  <Chevron size={14} />
                </button>
                {expanded && (
                  <div className="ml-3 mt-0.5 space-y-0.5 border-l border-[#1E293B] pl-2">
                    {entry.children.map((child) => {
                      const ChildIcon = child.icon
                      return (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          className={({ isActive }) =>
                            `flex items-center px-3 py-2 text-sm rounded-md transition-colors ${
                              isActive
                                ? 'bg-[#1E293B] text-white'
                                : 'text-[#94A3B8] hover:bg-[#1E293B] hover:text-white'
                            }`
                          }
                        >
                          <motion.span
                            whileHover={{ scale: 1.02 }}
                            transition={{ duration: 0.12, ease: 'easeOut' }}
                            className="flex items-center origin-left"
                          >
                            <ChildIcon size={16} className="mr-3" />
                            {child.label}
                          </motion.span>
                        </NavLink>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          }
          const Icon = entry.icon
          return (
            <NavLink
              key={entry.to}
              to={entry.to}
              className={({ isActive }) =>
                `flex items-center px-3 py-2 text-sm rounded-md transition-colors ${
                  isActive
                    ? 'bg-[#1E293B] text-white'
                    : 'text-[#94A3B8] hover:bg-[#1E293B] hover:text-white'
                }`
              }
            >
              <motion.span
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.12, ease: 'easeOut' }}
                className="flex items-center origin-left"
              >
                <Icon size={16} className="mr-3" />
                {entry.label}
              </motion.span>
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-[#1E293B] p-4">
        {profile && (
          <div className="mb-3">
            <div className="text-xs font-medium text-white truncate">{profile.full_name}</div>
            <div className="text-xs text-[#64748B] truncate">{profile.email}</div>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs text-[#94A3B8] hover:bg-[#1E293B] hover:text-white rounded-md transition-colors"
        >
          <LogOut size={14} />
          Logout
        </button>
      </div>
    </aside>
  )
}

export function MobileBottomNav({ role }: SidebarProps): JSX.Element {
  const items = getNavForRole(role).flatMap<NavItem>((entry) =>
    isGroup(entry) ? entry.children : [entry],
  )

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0F172A] border-t border-[#1E293B] flex">
      {items.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center gap-1 py-2 text-[10px] transition-colors ${
                isActive ? 'text-white' : 'text-[#94A3B8]'
              }`
            }
          >
            <Icon size={18} />
            <span className="truncate max-w-full px-1">{item.label}</span>
          </NavLink>
        )
      })}
    </nav>
  )
}
