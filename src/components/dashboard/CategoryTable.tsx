import type { CategoryStat } from '../../pages/DashboardPage'
import { formatINR } from '../../lib/currency'

interface Props {
  byCategory: CategoryStat[]
}

export default function CategoryTable({ byCategory }: Props) {
  if (byCategory.length === 0) {
    return (
      <div className="bg-surface-card border border-surface-border rounded-xl p-6">
        <h2 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
          By Category
        </h2>
        <p className="text-surface-muted text-sm">No category data available.</p>
      </div>
    )
  }

  const sorted = [...byCategory].sort((a, b) => {
    if (a.type !== b.type) return a.type === 'income' ? -1 : 1
    return a.category.localeCompare(b.category)
  })

  const maxTotal = Math.max(...sorted.map(r => r.total))

  return (
    <div className="bg-surface-card border border-surface-border rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-surface-border">
        <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
          By Category
        </h2>
        <p className="text-xs text-surface-muted mt-0.5">
          {byCategory.length} {byCategory.length === 1 ? 'category' : 'categories'}
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-border">
              <th className="text-left px-5 py-3 text-xs font-medium text-surface-muted uppercase tracking-wider">
                Category
              </th>
              <th className="text-left px-5 py-3 text-xs font-medium text-surface-muted uppercase tracking-wider">
                Type
              </th>
              <th className="text-right px-5 py-3 text-xs font-medium text-surface-muted uppercase tracking-wider">
                Total
              </th>
              <th className="text-right px-5 py-3 text-xs font-medium text-surface-muted uppercase tracking-wider">
                Count
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {sorted.map((row, i) => {
              const isIncome  = row.type === 'income'
              const barWidth  = maxTotal > 0 ? (row.total / maxTotal) * 100 : 0

              return (
                <tr
                  key={`${row.category}-${row.type}-${i}`}
                  className="hover:bg-surface/50 transition group"
                >
                  {/* Category + inline bar */}
                  <td className="px-5 py-3">
                    <div className="flex flex-col gap-1">
                      <span className="text-slate-200 font-medium capitalize">
                        {row.category}
                      </span>
                      {/* Mini bar */}
                      <div className="h-1 w-full max-w-[120px] bg-surface rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500
                            ${isIncome ? 'bg-emerald-500' : 'bg-red-500'}`}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Type badge */}
                  <td className="px-5 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium
                      ${isIncome
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-red-500/15     text-red-400'
                      }`}
                    >
                      {row.type}
                    </span>
                  </td>

                  {/* Total */}
                  <td className={`px-5 py-3 text-right font-mono font-semibold
                    ${isIncome ? 'text-emerald-400' : 'text-red-400'}`}
                  >
                    {formatINR(row.total)}
                  </td>

                  {/* Count */}
                  <td className="px-5 py-3 text-right text-surface-muted font-mono">
                    {row.count}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}