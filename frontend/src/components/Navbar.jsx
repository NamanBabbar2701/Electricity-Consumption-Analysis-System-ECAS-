import { LogOut, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Navbar() {
  const { user, logout } = useAuth()

  return (
    <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-sm">
      <div>
        <h1 className="text-lg font-semibold text-navy">
          Electricity <span className="text-electric">Analysis</span>
        </h1>
        <p className="text-xs text-slate-500 hidden sm:block">Consumption insights & billing</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex flex-col items-end text-right">
          <span className="text-sm font-medium text-slate-800">{user?.username}</span>
          <span className="text-xs text-slate-500 uppercase">{user?.role}</span>
        </div>
        <Link
          to="/profile"
          className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700"
          title="Profile"
        >
          <User className="w-5 h-5" />
        </Link>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-navy text-electric text-sm font-medium hover:bg-slate-800"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  )
}
