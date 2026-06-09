import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

export default function MonthlyBarChart({ data }) {
  const chartData = (data || []).map((d) => ({
    name: d.name?.split(' ')[0] || d.name,
    units: d.totalUnits,
  }))

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 h-80">
      <h3 className="text-sm font-semibold text-navy mb-3">Top consumers by total units</h3>
      <ResponsiveContainer width="100%" height="90%">
        <BarChart data={chartData} margin={{ left: 0, right: 8, top: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend />
          <Bar dataKey="units" name="Units" fill="#facc15" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
