import { formatMonthYear, formatMoney, statusColor } from '../utils/helpers.js'

export default function BillCard({ bill, onPay }) {
  const canPay = bill.status !== 'PAID'

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-2">
      <div className="flex justify-between items-start gap-2">
        <div>
          <p className="font-semibold text-navy">
            {bill.consumerName || 'Consumer'} · {formatMonthYear(bill.month, bill.year)}
          </p>
          <p className="text-xs text-slate-500">Meter {bill.meterNumber}</p>
        </div>
        <span className={`text-xs px-2 py-1 rounded-full border ${statusColor(bill.status)}`}>{bill.status}</span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <p className="text-slate-500">Units</p>
          <p className="font-medium">{bill.unitsConsumed}</p>
        </div>
        <div>
          <p className="text-slate-500">Amount</p>
          <p className="font-medium">{formatMoney(bill.finalAmount)}</p>
        </div>
      </div>
      {canPay ? (
        <button
          type="button"
          onClick={() => onPay(bill.id)}
          className="mt-2 w-full py-2 rounded-lg bg-electric text-navy text-sm font-semibold hover:bg-yellow-300"
        >
          Mark as paid
        </button>
      ) : (
        <p className="text-xs text-emerald-600 font-medium">Settled</p>
      )}
    </div>
  )
}
