import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!email.trim()) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email'
    if (!password) e.password = 'Password is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await login(email.trim(), password)
      toast.success('Welcome back')
      navigate('/', { replace: true })
    } catch (err) {
      let msg = err.response?.data?.message
      if (!msg && !err.response) {
        msg = 'Cannot reach the API. Start the backend on port 8080 (.\mvnw.cmd spring-boot:run) and ensure MongoDB is running.'
      }
      toast.error(msg || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
        <div className="bg-gradient-to-r from-navy to-slate-800 p-6 text-white flex items-center gap-3">
          <Zap className="w-10 h-10 text-electric" />
          <div>
            <h1 className="text-xl font-bold">Sign in</h1>
            <p className="text-slate-300 text-sm">Electricity Analysis System</p>
          </div>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-electric focus:border-electric outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            {errors.email ? <p className="text-red-600 text-xs mt-1">{errors.email}</p> : null}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-electric focus:border-electric outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            {errors.password ? <p className="text-red-600 text-xs mt-1">{errors.password}</p> : null}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-electric text-navy font-semibold hover:bg-yellow-300 disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
          <p className="text-center text-sm text-slate-600">
            No account?{' '}
            <Link to="/register" className="text-navy font-semibold hover:underline">
              Register
            </Link>
          </p>
          <p className="text-xs text-slate-500 text-center">
            Demo admin: admin@electricity.com / Admin@123 · consumer: consumer1@demo.com / Consumer@123
          </p>
        </form>
      </div>
    </div>
  )
}
