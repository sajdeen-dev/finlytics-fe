import type { TrendStat } from '../../pages/DashboardPage'
import { formatINR } from '../../lib/currency'

interface Props {
  trends: TrendStat[]
}

interface MergedTrend {
  month:          string
  incomeTotal:    number
  expenseTotal:   number
  incomeCount:    number
  expenseCount:   number
  net:            number
}

function formatMonth(raw: string): string {
  try {
    const date = new Date(`${raw}-01`)
    if (isNaN(date.getTime())) return raw
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  } catch {
    return raw
  }
}

function mergeTrends(trends: TrendStat[]): MergedTrend[] {
  const map = new Map<string, MergedTrend>()

  for (const row of trends) {
    const existing = map.get(row.month) ?? {
      month:        row.month,
      incomeTotal:  0,
      expenseTotal: 0,
      incomeCount:  0,
      expenseCount: 0,
      net:          0,
    }

    if (row.type === 'income') {
      existing.incomeTotal += row.total
      existing.incomeCount += row.count
    } else {
      existing.expenseTotal += row.total
      existing.expenseCount += row.count
    }

    existing.net = existing.incomeTotal - existing.expenseTotal
    map.set(row.month, existing)
  }

  return Array.from(map.values()).sort((a, b) =>
    a.month.localeCompare(b.month)
  )
}

export default function TrendsTable({ trends }: Props) {
  if (trends.length === 0) {
    return (
      <div className="bg-surface-card border border-surface-border rounded-xl p-6">
        <h2 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
          Monthly Trends
        </h2>
        <p className="text-surface-muted text-sm">No trend data available.</p>
      </div>
    )
  }

  const merged = mergeTrends(trends)
  const maxVal  = Math.max(...merged.map(r => Math.max(r.incomeTotal, r.expenseTotal)))

  return (
    <div className="bg-surface-card border border-surface-border rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-surface-border">
        <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
          Monthly Trends
        </h2>
        <p className="text-xs text-surface-muted mt-0.5">
          {merged.length} {merged.length === 1 ? 'month' : 'months'}
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-border">
              <th className="text-left px-5 py-3 text-xs font-medium text-surface-muted uppercase tracking-wider">
                Month
              </th>
              <th className="text-right px-5 py-3 text-xs font-medium text-surface-muted uppercase tracking-wider">
                Income
              </th>
              <th className="text-right px-5 py-3 text-xs font-medium text-surface-muted uppercase tracking-wider">
                Expenses
              </th>
              <th className="text-right px-5 py-3 text-xs font-medium text-surface-muted uppercase tracking-wider">
                Net
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {merged.map(row => {
              const isPositive    = row.net >= 0
              const incomeWidth   = maxVal > 0 ? (row.incomeTotal  / maxVal) * 100 : 0
              const expenseWidth  = maxVal > 0 ? (row.expenseTotal / maxVal) * 100 : 0

              return (
                <tr
                  key={row.month}
                  className="hover:bg-surface/50 transition"
                >
                  {/* Month */}
                  <td className="px-5 py-3">
                    <span className="text-slate-200 font-medium">
                      {formatMonth(row.month)}
                    </span>
                  </td>

                  {/* Income */}
                  <td className="px-5 py-3 text-right">
                    <div className="flex flex-col items-end gap-1">
                      <span className="font-mono font-semibold text-emerald-400">
                        {formatINR(row.incomeTotal)}
                      </span>
                      <div className="h-1 w-24 bg-surface rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${incomeWidth}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Expenses */}
                  <td className="px-5 py-3 text-right">
                    <div className="flex flex-col items-end gap-1">
                      <span className="font-mono font-semibold text-red-400">
                        {formatINR(row.expenseTotal)}
                      </span>
                      <div className="h-1 w-24 bg-surface rounded-full overflow-hidden">
                        <div
                          className="h-full bg-red-500 rounded-full transition-all duration-500"
                          style={{ width: `${expenseWidth}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Net */}
                  <td className="px-5 py-3 text-right">
                    <span className={`font-mono font-bold
                      ${isPositive ? 'text-brand-400' : 'text-orange-400'}`}
                    >
                      {isPositive ? '+' : ''}{formatINR(row.net)}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>

          {/* Totals footer */}
          {merged.length > 1 && (() => {
            const totalIncome   = merged.reduce((s, r) => s + r.incomeTotal,  0)
            const totalExpenses = merged.reduce((s, r) => s + r.expenseTotal, 0)
            const totalNet      = totalIncome - totalExpenses
            const isPositive    = totalNet >= 0

            return (
              <tfoot>
                <tr className="border-t-2 border-surface-border bg-surface/40">
                  <td className="px-5 py-3 text-xs font-semibold text-surface-muted uppercase tracking-wider">
                    Total
                  </td>
                  <td className="px-5 py-3 text-right font-mono font-bold text-emerald-400">
                    {formatINR(totalIncome)}
                  </td>
                  <td className="px-5 py-3 text-right font-mono font-bold text-red-400">
                    {formatINR(totalExpenses)}
                  </td>
                  <td className={`px-5 py-3 text-right font-mono font-bold
                    ${isPositive ? 'text-brand-400' : 'text-orange-400'}`}
                  >
                    {isPositive ? '+' : ''}{formatINR(totalNet)}
                  </td>
                </tr>
              </tfoot>
            )
          })()}
        </table>
      </div>
    </div>
  )
}