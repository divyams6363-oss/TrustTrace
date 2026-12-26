
import {
  LayoutDashboard,
  ScanSearch,
  BookOpen,
  Brain,
  Flag,
  User,
  ShieldCheck,
  History,
  TriangleAlert,
  Smartphone,
  LockKeyhole
} from 'lucide-react'

import { NavLink } from 'react-router-dom'
import { getSessionRole } from '../services/api'

const menuItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Scam Detector', path: '/detector', icon: ScanSearch },
  { name: 'Scan History', path: '/scan-history', icon: History },
  { name: 'Learning Hub', path: '/learning', icon: BookOpen },
  { name: 'Quiz', path: '/quiz', icon: Brain },
  { name: 'Report Scam', path: '/report-scam', icon: Flag },
  { name: 'Digital Arrest', path: '/digital-arrest', icon: TriangleAlert },
  { name: 'App Safety', path: '/app-awareness', icon: Smartphone },
  { name: 'My Profile', path: '/profile', icon: User },
]

export default function Sidebar() {
  const visibleMenuItems = getSessionRole() === 'admin'
    ? [...menuItems, { name: 'Admin', path: '/admin', icon: LockKeyhole }]
    : menuItems
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-white/10 bg-[#080d0b] p-4 lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r lg:p-5">

      <div className="mb-4 flex items-center gap-2 lg:mb-10">
        <ShieldCheck className="h-8 w-8 text-lime-400" />
        <span className="text-xl font-bold text-white">
          Trust<span className="text-lime-400">Trace</span>
        </span>
      </div>

      <p className="mb-3 hidden text-xs font-semibold uppercase tracking-widest text-gray-500 lg:block">
        Main Menu
      </p>

      <nav aria-label="Main navigation" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {visibleMenuItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/dashboard'}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-sm transition lg:gap-3 lg:px-4 lg:py-3 ${
                  isActive
                    ? 'bg-lime-400/10 text-lime-400'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-6 hidden rounded-xl border border-lime-400/20 bg-lime-400/5 p-4 lg:mt-auto lg:block">
        <p className="text-sm font-semibold text-lime-400">
          Stay Protected
        </p>
        <p className="mt-2 text-xs leading-5 text-gray-400">
          Stay alert and think before you click.
        </p>
      </div>

    </aside>
  )
}
