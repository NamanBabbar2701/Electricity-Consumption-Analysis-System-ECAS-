import {
  AlertTriangle,
  BarChart3,
  FileBarChart,
  Home,
  List,
  Receipt,
  UserPlus,
  Zap,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const linkBase =
  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors'

export default function Sidebar() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'

  const items = [
    { to: '/', label: 'Dashboard', icon: Home, show: true },
    { to: '/consumption', label: 'Consumption Entry', icon: Zap, show: isAdmin },
    { to: '/bills', label: 'Bills', icon: Receipt, show: true },
    { to: '/reports', label: 'Reports', icon: FileBarChart, show: true },
    { to: '/consumers', label: 'Consumers', icon: UserPlus, show: isAdmin },
    { to: '/alerts', label: 'Alerts', icon: AlertTriangle, show: true },
  ]

  return (
    <aside className="w-full md:w-64 bg-navy text-slate-200 flex-shrink-0 md:min-h-screen">
      <div className="p-4 flex items-center gap-2 border-b border-slate-700">
        <BarChart3 className="w-8 h-8 text-electric" />
        <span className="font-bold text-white tracking-tight">ECAS</span>
      </div>
      <nav className="p-3 flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-visible">
        {items
          .filter((i) => i.show)
          .map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `${linkBase} ${
                  isActive ? 'bg-slate-800 text-electric' : 'text-slate-300 hover:bg-slate-800/80'
                }`
              }
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {label}
            </NavLink>
          ))}
      </nav>
      <div className="hidden md:block p-4 text-xs text-slate-500 border-t border-slate-700">
        <List className="w-4 h-4 inline mr-1" />
        IITP ECAS stack demo
      </div>
    </aside>
  )
}
