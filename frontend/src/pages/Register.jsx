import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'CONSUMER',
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!form.username.trim() || form.username.trim().length < 3) {
      e.username = 'Username must be at least 3 characters'
    }
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email'
    if (!form.password || form.password.length < 6) {
      e.password = 'Password must be at least 6 characters'
    }
    if (!['ADMIN', 'CONSUMER'].includes(form.role)) e.role = 'Select a valid role'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      })
      toast.success('Account created')
      navigate('/', { replace: true })
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
        <div className="bg-gradient-to-r from-navy to-slate-800 p-6 text-white flex items-center gap-3">
          <UserPlus className="w-10 h-10 text-electric" />
          <div>
            <h1 className="text-xl font-bold">Create account</h1>
            <p className="text-slate-300 text-sm">Join the ECAS portal</p>
          </div>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-electric outline-none"
              value={form.username}
              onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
            />
            {errors.username ? <p className="text-red-600 text-xs mt-1">{errors.username}</p> : null}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-electric outline-none"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
            {errors.email ? <p className="text-red-600 text-xs mt-1">{errors.email}</p> : null}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-electric outline-none"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
            {errors.password ? <p className="text-red-600 text-xs mt-1">{errors.password}</p> : null}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-electric outline-none bg-white"
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            >
              <option value="CONSUMER">Consumer</option>
              <option value="ADMIN">Admin</option>
            </select>
            {errors.role ? <p className="text-red-600 text-xs mt-1">{errors.role}</p> : null}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-electric text-navy font-semibold hover:bg-yellow-300 disabled:opacity-60"
          >
            {loading ? 'Creating…' : 'Register'}
          </button>
          <p className="text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="text-navy font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
