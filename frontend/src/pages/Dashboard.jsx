import { useCallback, useEffect, useState } from 'react'
import { Building2, IndianRupee, Bell, Users, Zap } from 'lucide-react'
import toast from 'react-hot-toast'
import axiosInstance from '../api/axiosInstance.js'
import { useAuth } from '../context/AuthContext.jsx'
import StatCard from '../components/StatCard.jsx'
import ConsumptionChart from '../components/ConsumptionChart.jsx'
import MonthlyBarChart from '../components/MonthlyBarChart.jsx'
import AlertBanner from '../components/AlertBanner.jsx'
import { formatMoney } from '../utils/helpers.js'

export default function Dashboard() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [monthly, setMonthly] = useState([])
  const [top, setTop] = useState([])
  const [alerts, setAlerts] = useState([])
  const [consumerSummary, setConsumerSummary] = useState({
    unitsThisMonth: 0,
    pendingBills: 0,
    outstanding: 0,
    unreadAlerts: 0,
  })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      if (isAdmin) {
        const [s, m, t, a] = await Promise.all([
          axiosInstance.get('/admin/stats'),
          axiosInstance.get('/consumption/monthly-summary', { params: { months: 6 } }),
          axiosInstance.get('/consumption/top-consumers'),
          axiosInstance.get('/admin/alerts/unread'),
        ])
        setStats(s.data)
        setMonthly(m.data)
        setTop(t.data)
        setAlerts(a.data.slice(0, 8))
      } else if (user?.consumerId) {
        const [m, bills, al] = await Promise.all([
          axiosInstance.get('/consumption/monthly-summary', { params: { months: 6 } }),
          axiosInstance.get('/bills'),
          axiosInstance.get(`/alerts/${user.consumerId}`),
        ])
        setMonthly(m.data)
        setTop([])
        setStats(null)
        const now = new Date()
        const cur = m.data.find((d) => d.year === now.getFullYear() && d.month === now.getMonth() + 1)
        const pending = bills.data.filter((b) => b.status === 'PENDING' || b.status === 'OVERDUE')
        const outstanding = pending.reduce((acc, b) => acc + parseFloat(b.finalAmount || 0), 0)
        const unread = al.data.filter((x) => !x.read).length
        setConsumerSummary({
          unitsThisMonth: cur?.totalUnits ?? 0,
          pendingBills: pending.length,
          outstanding,
          unreadAlerts: unread,
        })
        setAlerts(al.data.filter((x) => !x.read).slice(0, 8))
      }
    } catch (e) {
      toast.error('Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }, [isAdmin, user?.consumerId])

  useEffect(() => {
    load()
  }, [load])

  const markRead = async (id) => {
    try {
      await axiosInstance.put(`/alerts/${id}/read`)
      setAlerts((prev) => prev.filter((a) => a.id !== id))
      toast.success('Alert dismissed')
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
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-navy">Dashboard</h2>
        <p className="text-slate-600 text-sm mt-1">
          {isAdmin ? 'Network-wide metrics and insights' : 'Your consumption overview'}
        </p>
      </div>

      {isAdmin && stats ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard title="Total consumers" value={stats.totalConsumers} icon={Users} />
          <StatCard title="Units this month" value={stats.totalUnitsThisMonth} icon={Zap} />
          <StatCard title="Revenue (paid bills)" value={formatMoney(stats.totalRevenue)} icon={IndianRupee} />
          <StatCard title="Pending bills" value={stats.pendingBillsCount} icon={Building2} />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard title="My units (this month)" value={consumerSummary.unitsThisMonth} icon={Zap} />
          <StatCard title="Pending bills" value={consumerSummary.pendingBills} icon={Building2} />
          <StatCard
            title="Outstanding"
            value={formatMoney(consumerSummary.outstanding)}
            icon={IndianRupee}
          />
          <StatCard title="Unread alerts" value={consumerSummary.unreadAlerts} icon={Bell} />
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <ConsumptionChart data={monthly} />
        {isAdmin ? <MonthlyBarChart data={top} /> : <div className="hidden lg:block" />}
      </div>

      <section>
        <h3 className="text-lg font-semibold text-navy mb-3">Recent alerts</h3>
        <div className="space-y-2 max-w-3xl">
          {alerts.length === 0 ? (
            <p className="text-slate-500 text-sm">No unread alerts right now.</p>
          ) : (
            alerts.map((a) => (
              <AlertBanner key={a.id} alert={a} onDismiss={markRead} />
            ))
          )}
        </div>
      </section>
    </div>
  )
}
