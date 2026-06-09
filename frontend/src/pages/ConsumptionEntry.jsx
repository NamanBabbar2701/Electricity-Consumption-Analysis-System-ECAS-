import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import axiosInstance from '../api/axiosInstance.js'
import { MONTHS } from '../utils/helpers.js'

const currentYear = new Date().getFullYear()

export default function ConsumptionEntry() {
  const [consumers, setConsumers] = useState([])
  const [consumerId, setConsumerId] = useState('')
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(currentYear)
  const [previousReading, setPreviousReading] = useState('')
  const [currentReading, setCurrentReading] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    ;(async () => {
      try {
        const { data } = await axiosInstance.get('/consumers')
        setConsumers(data)
        if (data.length) setConsumerId(data[0].id)
      } catch {
        toast.error('Failed to load consumers')
      } finally {
        setFetching(false)
      }
    })()
  }, [])

  const units = useMemo(() => {
    const p = parseInt(previousReading, 10)
    const c = parseInt(currentReading, 10)
    if (Number.isNaN(p) || Number.isNaN(c)) return null
    return c - p
  }, [previousReading, currentReading])

  const validate = () => {
    const e = {}
    if (!consumerId) e.consumerId = 'Select a consumer'
    if (!month) e.month = 'Select month'
    if (!year || year < 2000 || year > 2100) e.year = 'Enter valid year'
    const p = parseInt(previousReading, 10)
    const c = parseInt(currentReading, 10)
    if (Number.isNaN(p) || p < 0) e.previous = 'Valid previous reading required'
    if (Number.isNaN(c) || c < 0) e.current = 'Valid current reading required'
    if (!Number.isNaN(p) && !Number.isNaN(c) && c < p) {
      e.current = 'Current must be ≥ previous'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await axiosInstance.post('/consumption', {
        consumerId,
        month: Number(month),
        year: Number(year),
        previousReading: parseInt(previousReading, 10),
        currentReading: parseInt(currentReading, 10),
      })
      toast.success('Consumption recorded')
      setPreviousReading('')
      setCurrentReading('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed')
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-10 w-10 border-4 border-electric border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-navy">Consumption entry</h2>
        <p className="text-slate-600 text-sm mt-1">Record meter readings (admin only)</p>
      </div>
      <form onSubmit={submit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-sm">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Consumer</label>
          <select
            className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
            value={consumerId}
            onChange={(e) => setConsumerId(e.target.value)}
          >
            {consumers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — {c.meterNumber}
              </option>
            ))}
          </select>
          {errors.consumerId ? <p className="text-red-600 text-xs mt-1">{errors.consumerId}</p> : null}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Month</label>
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            {errors.month ? <p className="text-red-600 text-xs mt-1">{errors.month}</p> : null}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Year</label>
            <input
              type="number"
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              min={2000}
              max={2100}
            />
            {errors.year ? <p className="text-red-600 text-xs mt-1">{errors.year}</p> : null}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Previous reading</label>
            <input
              type="number"
              min={0}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              value={previousReading}
              onChange={(e) => setPreviousReading(e.target.value)}
            />
            {errors.previous ? <p className="text-red-600 text-xs mt-1">{errors.previous}</p> : null}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Current reading</label>
            <input
              type="number"
              min={0}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              value={currentReading}
              onChange={(e) => setCurrentReading(e.target.value)}
            />
            {errors.current ? <p className="text-red-600 text-xs mt-1">{errors.current}</p> : null}
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-sm">
          <span className="text-slate-600">Units consumed: </span>
          <span className="font-bold text-navy">{units == null ? '—' : units}</span>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-navy text-electric font-semibold hover:bg-slate-800 disabled:opacity-60"
        >
          {loading ? 'Saving…' : 'Submit reading'}
        </button>
      </form>
    </div>
  )
}
