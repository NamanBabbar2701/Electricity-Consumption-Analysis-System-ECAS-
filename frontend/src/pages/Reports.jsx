import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { jsPDF } from 'jspdf'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from 'recharts'
import axiosInstance from '../api/axiosInstance.js'
import { useAuth } from '../context/AuthContext.jsx'
import { downloadCsv, formatMonthYear, MONTHS } from '../utils/helpers.js'

const COLORS = ['#0f172a', '#facc15', '#38bdf8', '#94a3b8']

export default function Reports() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const [consumers, setConsumers] = useState([])
  const [consumerId, setConsumerId] = useState('')
  const [fromMonth, setFromMonth] = useState(1)
  const [fromYear, setFromYear] = useState(new Date().getFullYear())
  const [toMonth, setToMonth] = useState(new Date().getMonth() + 1)
  const [toYear, setToYear] = useState(new Date().getFullYear())
  const [loading, setLoading] = useState(false)
  const [records, setRecords] = useState([])
  const [pie, setPie] = useState([])

  const effectiveConsumerId = isAdmin ? consumerId : user?.consumerId

  const loadConsumers = useCallback(async () => {
    if (!isAdmin) return
    try {
      const { data } = await axiosInstance.get('/consumers')
      setConsumers(data)
      if (data.length) setConsumerId(data[0].id)
    } catch {
      toast.error('Failed to load consumers')
    }
  }, [isAdmin])

  useEffect(() => {
    loadConsumers()
  }, [loadConsumers])

  const applyFilter = (list) => {
    const from = fromYear * 100 + fromMonth
    const to = toYear * 100 + toMonth
    return list.filter((r) => {
      const ry = r.year * 100 + r.month
      return ry >= from && ry <= to
    })
  }

  const fetchData = async () => {
    if (!effectiveConsumerId) {
      toast.error('No consumer profile')
      return
    }
    setLoading(true)
    try {
      const { data } = await axiosInstance.get(`/consumption/${effectiveConsumerId}`)
      setRecords(applyFilter(data).sort((a, b) => a.year * 100 + a.month - (b.year * 100 + b.month)))
      if (isAdmin) {
        const params = { fromYear, fromMonth, toYear, toMonth }
        const dist = await axiosInstance.get('/consumption/connection-distribution', { params })
        setPie(dist.data.map((d) => ({ name: d.name, value: d.value })))
      } else {
        setPie([])
      }
    } catch {
      toast.error('Failed to load report data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (effectiveConsumerId) {
      fetchData()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveConsumerId, isAdmin])

  const chartData = records.map((r) => ({
    name: formatMonthYear(r.month, r.year),
    units: r.unitsConsumed,
  }))

  const exportCsv = () => {
    const header = ['Month', 'Year', 'Units', 'Previous', 'Current', 'Meter']
    const rows = [header, ...records.map((r) => [r.month, r.year, r.unitsConsumed, r.previousReading, r.currentReading, r.meterNumber])]
    downloadCsv('consumption-report.csv', rows)
    toast.success('CSV downloaded')
  }

  const exportPdf = () => {
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text('Electricity consumption report', 14, 18)
    doc.setFontSize(11)
    let y = 28
    doc.text(`Consumer ID: ${effectiveConsumerId}`, 14, y)
    y += 7
    doc.text(`Range: ${formatMonthYear(fromMonth, fromYear)} – ${formatMonthYear(toMonth, toYear)}`, 14, y)
    y += 10
    records.forEach((r) => {
      doc.text(
        `${formatMonthYear(r.month, r.year)}: ${r.unitsConsumed} units (prev ${r.previousReading} → curr ${r.currentReading})`,
        14,
        y,
      )
      y += 6
      if (y > 280) {
        doc.addPage()
        y = 20
      }
    })
    doc.save('consumption-report.pdf')
    toast.success('PDF downloaded')
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-navy">Reports</h2>
        <p className="text-slate-600 text-sm mt-1">Visualize usage and export summaries</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col lg:flex-row lg:items-end gap-4 flex-wrap">
        {isAdmin ? (
          <div className="min-w-[200px]">
            <label className="text-xs font-medium text-slate-600">Consumer</label>
            <select
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
              value={consumerId}
              onChange={(e) => setConsumerId(e.target.value)}
            >
              {consumers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-600">From month</label>
            <select
              className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 bg-white text-sm"
              value={fromMonth}
              onChange={(e) => setFromMonth(Number(e.target.value))}
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">From year</label>
            <input
              type="number"
              className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm"
              value={fromYear}
              onChange={(e) => setFromYear(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">To month</label>
            <select
              className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 bg-white text-sm"
              value={toMonth}
              onChange={(e) => setToMonth(Number(e.target.value))}
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">To year</label>
            <input
              type="number"
              className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm"
              value={toYear}
              onChange={(e) => setToYear(Number(e.target.value))}
            />
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-navy text-electric font-semibold text-sm disabled:opacity-60"
          >
            {loading ? 'Loading…' : 'Apply'}
          </button>
          <button type="button" onClick={exportCsv} className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium">
            Export CSV
          </button>
          <button type="button" onClick={exportPdf} className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium">
            Export PDF
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-4 h-96">
          <h3 className="text-sm font-semibold text-navy mb-2">Consumption over time</h3>
          <ResponsiveContainer width="100%" height="88%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorUnits" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#facc15" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#facc15" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="units" stroke="#0f172a" fillOpacity={1} fill="url(#colorUnits)" name="Units" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 h-96">
          <h3 className="text-sm font-semibold text-navy mb-2">By connection type (admin)</h3>
          {isAdmin && pie.length > 0 ? (
            <ResponsiveContainer width="100%" height="88%">
              <PieChart>
                <Pie data={pie} dataKey="value" nameKey="name" outerRadius={100} label>
                  {pie.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-slate-500 mt-8">
              {isAdmin ? 'No distribution for selected window.' : 'Administrators see system-wide mix by connection type.'}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
