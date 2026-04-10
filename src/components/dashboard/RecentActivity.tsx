import type { Record } from '../../pages/DashboardPage'
import { formatINR } from '../../lib/currency'

interface Props {
  recentActivity: Record[]
}

function formatDate(raw: string): string {
  try {
    return new Date(raw).toLocaleDateString('en-US', {
      month: 'short',
      day:   'numeric',
      year:  'numeric',
    })
  } catch {
    return raw
  }
}

export default function RecentActivity({ recentActivity }: Props) {
  const records = recentActivity.slice(0, 10)

  return (
    <div className="bg-surface-card border border-surface-border rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-surface-border flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
            Recent Activity
          </h2>
          <p className="text-xs text-surface-muted mt-0.5">
            Last {records.length} transaction{records.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Legend */}
        <div className="hidden sm:flex items-center gap-4 text-xs text-surface-muted">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Income
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            Expense
          </span>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="px-5 py-10 text-center text-surface-muted text-sm">
          No recent transactions found.
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden sm:block overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border">
                  <th className="text-left px-5 py-3 text-xs font-medium text-surface-muted uppercase tracking-wider">
                    Date
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-surface-muted uppercase tracking-wider">
                    Category
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-surface-muted uppercase tracking-wider">
                    Type
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-surface-muted uppercase tracking-wider">
                    Notes
                  </th>
                  <th className="text-right px-5 py-3 text-xs font-medium text-surface-muted uppercase tracking-wider">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {records.map((record, i) => {
                  const isIncome = record.type === 'income'
                  return (
                    <tr
                      key={record.id ?? i}
                      className="hover:bg-surface/50 transition group"
                    >
                      {/* Date */}
                      <td className="px-5 py-3 text-surface-muted font-mono text-xs whitespace-nowrap">
                        {formatDate(record.date)}
                      </td>

                      {/* Category */}
                      <td className="px-5 py-3">
                        <span className="text-slate-200 font-medium capitalize">
                          {record.category}
                        </span>
                      </td>

                      {/* Type badge */}
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium
                          ${isIncome
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-red-500/15     text-red-400'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full
                            ${isIncome ? 'bg-emerald-400' : 'bg-red-400'}`}
                          />
                          {record.type}
                        </span>
                      </td>

                      {/* Notes */}
                      <td className="px-5 py-3 text-surface-muted text-xs max-w-[200px] truncate">
                        {record.notes ?? '—'}
                      </td>

                      {/* Amount */}
                      <td className={`px-5 py-3 text-right font-mono font-bold whitespace-nowrap
                        ${isIncome ? 'text-emerald-400' : 'text-red-400'}`}
                      >
                        {isIncome ? '+' : '-'}{formatINR(record.amount)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile card list */}
          <ul className="sm:hidden divide-y divide-surface-border">
            {records.map((record, i) => {
              const isIncome = record.type === 'income'
              return (
                <li key={record.id ?? i} className="px-5 py-4 flex items-start justify-between gap-3">
                  {/* Left: dot + category + date */}
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={`mt-1 w-2 h-2 rounded-full shrink-0
                      ${isIncome ? 'bg-emerald-400' : 'bg-red-400'}`}
                    />
                    <div className="min-w-0">
                      <p className="text-slate-200 font-medium capitalize truncate">
                        {record.category}
                      </p>
                      <p className="text-xs text-surface-muted mt-0.5">
                        {formatDate(record.date)}
                        {record.notes ? ` · ${record.notes}` : ''}
                      </p>
                    </div>
                  </div>

                  {/* Right: amount + badge */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className={`font-mono font-bold text-sm
                      ${isIncome ? 'text-emerald-400' : 'text-red-400'}`}
                    >
                      {isIncome ? '+' : '-'}{formatINR(record.amount)}
                    </span>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium
                      ${isIncome
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-red-500/15     text-red-400'
                      }`}
                    >
                      {record.type}
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}