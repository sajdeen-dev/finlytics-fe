import type { Summary } from '../../pages/DashboardPage'
import { formatINR } from '../../lib/currency'

interface Props {
  summary: Summary
}

interface CardConfig {
  label:     string
  value:     string
  sub?:      string
  accent:    string
  iconPath:  string
}

export default function SummaryCards({ summary }: Props) {
  const { totalIncome, totalExpenses, netBalance, totalRecords } = summary

  const cards: CardConfig[] = [
    {
      label:    'Total Income',
      value:    formatINR(totalIncome),
      accent:   'green',
      iconPath: 'M12 19V5m0 0-7 7m7-7 7 7', // arrow up
    },
    {
      label:    'Total Expenses',
      value:    formatINR(totalExpenses),
      accent:   'red',
      iconPath: 'M12 5v14m0 0 7-7m-7 7-7-7', // arrow down
    },
    {
      label:    'Net Balance',
      value:    formatINR(netBalance),
      sub:      netBalance >= 0 ? 'Surplus' : 'Deficit',
      accent:   netBalance >= 0 ? 'blue' : 'orange',
      iconPath: 'M3 12h18M3 6h18M3 18h18', // bars
    },
    {
      label:    'Total Records',
      value:    totalRecords.toString(),
      accent:   'slate',
      iconPath: 'M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z', // document
    },
  ]

  const accentClasses: Record<string, { icon: string; value: string; glow: string }> = {
    green:  { icon: 'text-emerald-400', value: 'text-emerald-400', glow: 'bg-emerald-500/10' },
    red:    { icon: 'text-red-400',     value: 'text-red-400',     glow: 'bg-red-500/10'     },
    blue:   { icon: 'text-brand-400',   value: 'text-brand-400',   glow: 'bg-brand-500/10'   },
    orange: { icon: 'text-orange-400',  value: 'text-orange-400',  glow: 'bg-orange-500/10'  },
    slate:  { icon: 'text-slate-400',   value: 'text-white',       glow: 'bg-slate-500/10'   },
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(card => {
        const ac = accentClasses[card.accent]
        return (
          <div
            key={card.label}
            className="bg-surface-card border border-surface-border rounded-xl p-5
                       hover:border-slate-600 transition group"
          >
            {/* Icon */}
            <div className={`inline-flex items-center justify-center w-9 h-9 rounded-lg mb-4 ${ac.glow}`}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`w-4 h-4 ${ac.icon}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={card.iconPath} />
              </svg>
            </div>

            {/* Label */}
            <p className="text-xs font-medium text-surface-muted uppercase tracking-wider mb-1">
              {card.label}
            </p>

            {/* Value */}
            <p className={`text-2xl font-bold font-mono tracking-tight ${ac.value}`}>
              {card.value}
            </p>

            {/* Sub label */}
            {card.sub && (
              <p className={`text-xs mt-1 font-medium ${ac.icon}`}>
                {card.sub}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}