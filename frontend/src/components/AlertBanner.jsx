import { AlertTriangle, CalendarClock, Flame } from 'lucide-react'

const typeMeta = {
  HIGH_USAGE: { label: 'High usage', color: 'text-orange-700 bg-orange-50 border-orange-200', Icon: Flame },
  BILL_DUE: { label: 'Bill due', color: 'text-amber-800 bg-amber-50 border-amber-200', Icon: CalendarClock },
  OVERDUE: { label: 'Overdue', color: 'text-red-800 bg-red-50 border-red-200', Icon: AlertTriangle },
}

export default function AlertBanner({ alert, onDismiss }) {
  const meta = typeMeta[alert.type] || {
    label: alert.type,
    color: 'text-slate-700 bg-slate-50 border-slate-200',
    Icon: AlertTriangle,
  }
  const Icon = meta.Icon

  return (
    <div className={`flex gap-3 p-3 rounded-lg border ${meta.color}`}>
      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide">{meta.label}</p>
        <p className="text-sm mt-0.5">{alert.message}</p>
        {alert.consumerName ? (
          <p className="text-xs opacity-80 mt-1">{alert.consumerName}</p>
        ) : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={() => onDismiss(alert.id)}
          className="text-xs font-medium underline flex-shrink-0"
        >
          Mark read
        </button>
      ) : null}
    </div>
  )
}
