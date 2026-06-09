import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatMonthYear } from '../utils/helpers.js'

export default function ConsumptionChart({ data }) {
  const chartData = (data || []).map((d) => ({
    ...d,
    name: formatMonthYear(d.month, d.year),
  }))

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 h-80">
      <h3 className="text-sm font-semibold text-navy mb-3">Monthly consumption trend</h3>
      <ResponsiveContainer width="100%" height="90%">
        <LineChart data={chartData} margin={{ left: 0, right: 8, top: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="totalUnits" name="Units" stroke="#0f172a" strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
