import { useState } from 'react'
import toast from 'react-hot-toast'
import axiosInstance from '../api/axiosInstance.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function Profile() {
  const { user } = useAuth()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!currentPassword) e.currentPassword = 'Required'
    if (!newPassword || newPassword.length < 6) e.newPassword = 'At least 6 characters'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await axiosInstance.put('/auth/change-password', {
        currentPassword,
        newPassword,
      })
      toast.success('Password updated')
      setCurrentPassword('')
      setNewPassword('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-navy">Profile</h2>
        <p className="text-slate-600 text-sm mt-1">Account details and security</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-2">
        <p className="text-sm text-slate-500">Username</p>
        <p className="font-semibold text-navy">{user?.username}</p>
        <p className="text-sm text-slate-500 mt-4">Email</p>
        <p className="font-semibold text-navy">{user?.email}</p>
        <p className="text-sm text-slate-500 mt-4">Role</p>
        <p className="font-semibold text-navy uppercase">{user?.role}</p>
        {user?.consumerId ? (
          <>
            <p className="text-sm text-slate-500 mt-4">Consumer profile</p>
            <p className="font-mono text-sm text-slate-800">{user.consumerId}</p>
          </>
        ) : null}
      </div>

      <form onSubmit={submit} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
        <h3 className="font-semibold text-navy">Change password</h3>
        <div>
          <label className="text-sm font-medium text-slate-700">Current password</label>
          <input
            type="password"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          {errors.currentPassword ? <p className="text-xs text-red-600 mt-1">{errors.currentPassword}</p> : null}
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">New password</label>
          <input
            type="password"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          {errors.newPassword ? <p className="text-xs text-red-600 mt-1">{errors.newPassword}</p> : null}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-electric text-navy font-semibold disabled:opacity-60"
        >
          {loading ? 'Updating…' : 'Update password'}
        </button>
      </form>
    </div>
  )
}
