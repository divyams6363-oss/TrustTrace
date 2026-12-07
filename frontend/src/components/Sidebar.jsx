
import {
  LayoutDashboard,
  ScanSearch,
  BookOpen,
  Brain,
  Flag,
  User,
  ShieldCheck
} from 'lucide-react'

import { NavLink } from 'react-router-dom'

const menuItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Scam Detector', path: '/detector', icon: ScanSearch },
  { name: 'Learning Hub', path: '/learning', icon: BookOpen },
  { name: 'Quiz', path: '/quiz', icon: Brain },
  { name: 'Report Scam', path: '/report-scam', icon: Flag },
  { name: 'My Profile', path: '/profile', icon: User },
]

export default function Sidebar() {
  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-white/10 bg-[#080d0b] p-5">

      <div className="mb-10 flex items-center gap-2">
        <ShieldCheck className="h-8 w-8 text-lime-400" />
        <span className="text-xl font-bold text-white">
          Trust<span className="text-lime-400">Trace</span>
        </span>
      </div>

      <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-gray-500">
        Main Menu
      </p>

      <nav className="flex flex-col gap-2">
        {menuItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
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

      <div className="mt-auto rounded-xl border border-lime-400/20 bg-lime-400/5 p-4">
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
