import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import axiosInstance from '../api/axiosInstance.js'
import { useAuth } from '../context/AuthContext.jsx'
import { formatMonthYear, formatMoney, MONTHS, statusColor } from '../utils/helpers.js'

export default function BillManagement() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)
  const [genOpen, setGenOpen] = useState(false)
  const [consumers, setConsumers] = useState([])
  const [genConsumer, setGenConsumer] = useState('')
  const [genMonth, setGenMonth] = useState(new Date().getMonth() + 1)
  const [genYear, setGenYear] = useState(new Date().getFullYear())

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await axiosInstance.get('/bills')
      setBills(data)
    } catch {
      toast.error('Failed to load bills')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (!genOpen || !isAdmin) return
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await axiosInstance.get('/consumers')
        if (cancelled) return
        setConsumers(data)
        setGenConsumer((prev) => prev || data[0]?.id || '')
      } catch {
        toast.error('Could not load consumers')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [genOpen, isAdmin])

  const pay = async (id) => {
    try {
      await axiosInstance.put(`/bills/${id}/pay`)
      toast.success('Bill marked paid')
      load()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Update failed')
    }
  }

  const generate = async () => {
    if (!genConsumer) {
      toast.error('Select consumer')
      return
    }
    try {
      await axiosInstance.post(`/bills/generate/${genConsumer}/${genMonth}/${genYear}`)
      toast.success('Bill generated')
      setGenOpen(false)
      load()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Generation failed')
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-navy">Bill management</h2>
          <p className="text-slate-600 text-sm mt-1">Review and settle electricity bills</p>
        </div>
        {isAdmin ? (
          <button
            type="button"
            onClick={() => setGenOpen(true)}
            className="px-4 py-2 rounded-lg bg-electric text-navy font-semibold hover:bg-yellow-300"
          >
            Generate bill
          </button>
        ) : null}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Consumer</th>
              <th className="px-4 py-3 font-semibold">Meter</th>
              <th className="px-4 py-3 font-semibold">Period</th>
              <th className="px-4 py-3 font-semibold">Units</th>
              <th className="px-4 py-3 font-semibold">Amount</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((b) => (
              <tr key={b.id} className="border-t border-slate-100 hover:bg-slate-50/80">
                <td className="px-4 py-3">{b.consumerName}</td>
                <td className="px-4 py-3">{b.meterNumber}</td>
                <td className="px-4 py-3 whitespace-nowrap">{formatMonthYear(b.month, b.year)}</td>
                <td className="px-4 py-3">{b.unitsConsumed}</td>
                <td className="px-4 py-3">{formatMoney(b.finalAmount)}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full border ${statusColor(b.status)}`}>
                    {b.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {b.status !== 'PAID' ? (
                    <button
                      type="button"
                      onClick={() => pay(b.id)}
                      className="text-navy font-medium hover:underline"
                    >
                      Mark paid
                    </button>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {bills.length === 0 ? (
          <p className="p-6 text-center text-slate-500">No bills found.</p>
        ) : null}
      </div>

      {genOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-semibold text-navy">Generate bill</h3>
            <div>
              <label className="text-sm font-medium text-slate-700">Consumer</label>
              <select
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
                value={genConsumer}
                onChange={(e) => setGenConsumer(e.target.value)}
              >
                {consumers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-slate-700">Month</label>
                <select
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
                  value={genMonth}
                  onChange={(e) => setGenMonth(Number(e.target.value))}
                >
                  {MONTHS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Year</label>
                <input
                  type="number"
                  min={2000}
                  max={2100}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  value={genYear}
                  onChange={(e) => setGenYear(Number(e.target.value))}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setGenOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={generate}
                className="px-4 py-2 rounded-lg bg-navy text-electric font-semibold"
              >
                Generate
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
