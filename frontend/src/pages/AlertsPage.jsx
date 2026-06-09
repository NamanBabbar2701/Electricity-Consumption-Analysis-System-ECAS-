import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import axiosInstance from '../api/axiosInstance.js'
import { useAuth } from '../context/AuthContext.jsx'
import AlertBanner from '../components/AlertBanner.jsx'

export default function AlertsPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      if (isAdmin) {
        const { data } = await axiosInstance.get('/admin/alerts/unread')
        setAlerts(data)
      } else if (user?.consumerId) {
        const { data } = await axiosInstance.get(`/alerts/${user.consumerId}`)
        setAlerts(data.filter((a) => !a.read))
      } else {
        setAlerts([])
      }
    } catch {
      toast.error('Failed to load alerts')
    } finally {
      setLoading(false)
    }
  }, [isAdmin, user?.consumerId])

  useEffect(() => {
    load()
  }, [load])

  const mark = async (id) => {
    try {
      await axiosInstance.put(`/alerts/${id}/read`)
      setAlerts((prev) => prev.filter((a) => a.id !== id))
      toast.success('Marked as read')
    } catch {
      toast.error('Could not update alert')
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-10 w-10 border-4 border-electric border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-4 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold text-navy">Alerts</h2>
        <p className="text-slate-600 text-sm mt-1">Unread notifications for high usage, bills, and overdue amounts</p>
      </div>
      {alerts.length === 0 ? (
        <p className="text-slate-500">You are all caught up.</p>
      ) : (
        <div className="space-y-2">
          {alerts.map((a) => (
            <AlertBanner key={a.id} alert={a} onDismiss={mark} />
          ))}
        </div>
      )}
    </div>
  )
}
