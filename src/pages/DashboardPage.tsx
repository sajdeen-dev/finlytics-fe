import { useEffect, useRef, useState } from 'react'
import {
  Chart,
  LineElement,
  PointElement,
  LineController,
  CategoryScale,
  LinearScale,
  Tooltip,
  DoughnutController,
  ArcElement,
} from 'chart.js'
import axios from 'axios'
import api from '../lib/axios'
import { formatINR, splitINR } from '../lib/currency'
import { useAuth } from '../context/AuthContext'
import StatsCards from '../components/stats/Stats'

Chart.register(
  LineElement, PointElement, LineController,
  CategoryScale, LinearScale, Tooltip,
  DoughnutController, ArcElement
)

interface Summary {
  totalIncome: number
  totalExpenses: number
  netBalance: number
  totalRecords: number
}
interface CategoryStat {
  category: string
  type: 'income' | 'expense'
  total: number
  count: number
}
interface TrendStat {
  month: string
  type: 'income' | 'expense'
  total: number
  count: number
}
export interface Record {
  id: string
  amount: number
  type: 'income' | 'expense'
  category: string
  date: string
  notes?: string
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function num(v: unknown, fallback = 0): number {
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}

function axiosErrorMessage(err: unknown): string {
  if (axios.isAxiosError<{ error?: string }>(err)) {
    return err.response?.data?.error ?? err.message
  }
  return err instanceof Error ? err.message : 'Request failed'
}

function trendMonthToIndex(month: string | null | undefined): number {
  if (month == null) return -1
  const ym = String(month).trim()
  const m = ym.match(/^(\d{4})-(\d{1,2})/)
  if (m) {
    const idx = parseInt(m[2], 10) - 1
    return idx >= 0 && idx < 12 ? idx : -1
  }
  return MONTHS.findIndex(name => ym.toLowerCase().startsWith(name.toLowerCase()))
}

function normalizeSummary(raw: unknown): Summary | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as { [key: string]: unknown }
  return {
    totalIncome: num(o.totalIncome ?? o.totalincome),
    totalExpenses: num(o.totalExpenses ?? o.totalexpenses),
    netBalance: num(o.netBalance ?? o.netbalance),
    totalRecords: num(o.totalRecords ?? o.totalrecords),
  }
}

function normalizeCategoryStats(raw: unknown): CategoryStat[] {
  if (!Array.isArray(raw)) return []
  return raw.map((row) => {
    const o = row as { [key: string]: unknown }
    return {
      category: String(o.category ?? ''),
      type: o.type === 'income' ? 'income' : 'expense',
      total: num(o.total),
      count: num(o.count),
    }
  })
}

function normalizeTrends(raw: unknown): TrendStat[] {
  if (!Array.isArray(raw)) return []
  return raw.map((row) => {
    const o = row as { [key: string]: unknown }
    return {
      month: String(o.month ?? ''),
      type: o.type === 'income' ? 'income' : 'expense',
      total: num(o.total),
      count: num(o.count),
    }
  })
}

function normalizeRecent(raw: unknown): Record[] {
  if (!Array.isArray(raw)) return []
  return raw.map((row) => {
    const o = row as { [key: string]: unknown }
    return {
      id: String(o.id ?? ''),
      amount: num(o.amount),
      type: o.type === 'income' ? 'income' : 'expense',
      category: String(o.category ?? ''),
      date: String(o.date ?? ''),
      notes: o.notes != null ? String(o.notes) : undefined,
    }
  })
}

function buildMonthlyArrays(trends: TrendStat[]) {
  const income = Array(12).fill(0)
  const expenses = Array(12).fill(0)
  for (const t of trends) {
    const idx = trendMonthToIndex(t.month)
    if (idx === -1) continue
    const amount = num(t.total)
    if (t.type === 'income') income[idx] += amount
    else expenses[idx] += amount
  }
  return { income, expenses }
}

const EXPENSE_COLORS = ['#4ade80', '#f87171', '#fbbf24', '#38bdf8']

export default function DashboardPage() {
  const { user } = useAuth()

  const [summary, setSummary] = useState<Summary | null>(null)
  const [byCategory, setByCategory] = useState<CategoryStat[]>([])
  const [trends, setTrends] = useState<TrendStat[]>([])
  const [recent, setRecent] = useState<Record[]>([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)

  const lineRef = useRef<HTMLCanvasElement>(null)
  const donutRef = useRef<HTMLCanvasElement>(null)
  const lineChart = useRef<Chart | null>(null)
  const donutChart = useRef<Chart | null>(null)

  useEffect(() => {
    async function fetchAll() {
      setFetchError(null)
      const settled = await Promise.allSettled([
        api.get<{ summary: unknown }>('/api/dashboard/summary'),
        api.get<{ byCategory: unknown }>('/api/dashboard/by-category'),
        api.get<{ trends: unknown }>('/api/dashboard/trends'),
        api.get<{ recentActivity: unknown }>('/api/dashboard/recent'),
      ])

      const errors: string[] = []

      if (settled[0].status === 'fulfilled') {
        setSummary(normalizeSummary(settled[0].value.data.summary))
      } else {
        errors.push(axiosErrorMessage(settled[0].reason))
      }
      if (settled[1].status === 'fulfilled') {
        setByCategory(normalizeCategoryStats(settled[1].value.data.byCategory))
      } else {
        errors.push(axiosErrorMessage(settled[1].reason))
      }
      if (settled[2].status === 'fulfilled') {
        setTrends(normalizeTrends(settled[2].value.data.trends))
      } else {
        errors.push(axiosErrorMessage(settled[2].reason))
      }
      if (settled[3].status === 'fulfilled') {
        setRecent(normalizeRecent(settled[3].value.data.recentActivity))
      } else {
        errors.push(axiosErrorMessage(settled[3].reason))
      }

      if (errors.length) {
        const joined = errors.filter(Boolean).join(' · ')
        const forbidden = settled.some(
          (r): r is PromiseRejectedResult =>
            r.status === 'rejected' &&
            axios.isAxiosError(r.reason) &&
            r.reason.response?.status === 403
        )
        setFetchError(forbidden ? `${joined} (analyst or admin required)` : joined)
      }
      setLoading(false)
    }
    fetchAll()
  }, [])

  useEffect(() => {
    if (!lineRef.current || !donutRef.current) return

    const { income, expenses } = buildMonthlyArrays(trends)
    const incomeMax = income.length ? Math.max(...income) : 0
    const expensesMax = expenses.length ? Math.max(...expenses) : 0

    lineChart.current?.destroy()
    donutChart.current?.destroy()

    lineChart.current = new Chart(lineRef.current, {
      type: 'line',
      data: {
        labels: MONTHS,
        datasets: [
          {
            label: 'Total income',
            data: income,
            borderColor: '#4ade80',
            backgroundColor: 'transparent',
            borderWidth: 2.5,
            tension: 0.45,
            pointRadius: income.map((_, i) => i === income.indexOf(incomeMax) ? 5 : 0),
            pointBackgroundColor: '#27272a',
            pointBorderColor: '#4ade80',
            pointBorderWidth: 2,
          },
          {
            label: 'Total expenses',
            data: expenses,
            borderColor: '#fbbf24',
            backgroundColor: 'transparent',
            borderWidth: 2.5,
            tension: 0.45,
            pointRadius: expenses.map((_, i) => i === expenses.indexOf(expensesMax) ? 5 : 0),
            pointBackgroundColor: '#27272a',
            pointBorderColor: '#fbbf24',
            pointBorderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => formatINR(Number(ctx.parsed.y ?? 0)),
            },
            backgroundColor: '#18181b',
            titleColor: '#f4f4f5',
            bodyColor: '#e4e4e7',
            padding: 10,
            cornerRadius: 8,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: { color: '#71717a', font: { size: 11 } },
          },
          y: {
            display: false,
          },
        },
      },
    })

    const expCatsForDonut = byCategory.filter(c => c.type === 'expense').slice(0, 4)
    const donutTotals = expCatsForDonut.map(c => Math.max(0, num(c.total)))
    const donutData = donutTotals.some(t => t > 0)
      ? donutTotals
      : [1]
    const donutColors = donutTotals.some(t => t > 0)
      ? EXPENSE_COLORS.slice(0, donutData.length)
      : ['#3f3f46']

    donutChart.current = new Chart(donutRef.current, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: donutData,
          backgroundColor: donutColors,
          borderWidth: 3,
          borderColor: '#000000',
          hoverBorderColor: '#27272a',
        }],
      },
      options: {
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false },
        },
      },
    })

    return () => {
      lineChart.current?.destroy()
      donutChart.current?.destroy()
    }
  }, [trends, byCategory])

  const avgIncome = summary ? summary.totalIncome / 12 : 0
  const avgExpenses = summary ? summary.totalExpenses / 12 : 0

  const dailyExp = summary ? summary.totalExpenses / 365 : 0
  const weeklyExp = summary ? summary.totalExpenses / 52 : 0
  const monthlyExp = summary ? summary.totalExpenses / 12 : 0

  const expCats = byCategory.filter(c => c.type === 'expense').slice(0, 4)
  const topExpCat = expCats[0]

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const firstName = user?.email?.split('@')[0] ?? 'there'

  if (loading) {
    return (
      <div className="flex min-h-[50vh] w-full min-w-0 flex-1 items-center justify-center bg-black">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-800 border-t-emerald-400" />
      </div>
    )
  }

  return (
    <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col bg-black text-zinc-100">

      {fetchError && (
        <div className="mb-4 shrink-0 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          {fetchError}
          {/analyst or admin required/i.test(fetchError) ? (
            <span className="mt-1 block text-xs text-amber-200/80">
              Sign in as an analyst or admin, or ask an admin to upgrade your role.
            </span>
          ) : null}
        </div>
      )}


      <div className="mb-5 flex w-full shrink-0 items-start justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-zinc-50 tracking-tight">
            {greeting}, {firstName.charAt(0).toUpperCase() + firstName.slice(1)}
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">This is your finance report</p>
        </div>
      </div>

      <div
        className="grid min-h-0 w-full min-w-0 flex-1 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-stretch"
      >


        <div className="flex w-full min-w-0 flex-col gap-4">


          <div className="w-full min-w-0 shrink-0">
            <StatsCards summary={summary} />
          </div>


          <div className="flex flex-col bg-zinc-900/70 rounded-2xl border border-zinc-800 p-6 shadow-xl shadow-black/40">
            <div className="mb-3 flex shrink-0 items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-100">Statistics</p>
                <div className="flex gap-4 mt-1.5">
                  <span className="flex items-center gap-1.5 text-xs text-zinc-500">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                    Total income
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-zinc-500">
                    <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                    Total expenses
                  </span>
                </div>
              </div>
              <button className="flex items-center gap-1.5 text-xs text-zinc-300
                                 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1.5 hover:bg-zinc-700">
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <rect x="1" y="2" width="11" height="10" rx="2" stroke="#a1a1aa" strokeWidth="1" />
                  <path d="M1 5h11M4 1v2M9 1v2" stroke="#a1a1aa" strokeWidth="1" strokeLinecap="round" />
                </svg>
                Monthly
              </button>
            </div>

            <div className="relative h-[200px] w-full">
              <canvas ref={lineRef} />
            </div>

            <div className="mt-4 grid shrink-0 grid-cols-2 gap-5 border-t border-zinc-800 pt-4">
              <div>
                <p className="text-[11px] text-zinc-500 mb-1">Average income</p>
                <div className="text-xl font-semibold text-zinc-50">
                  {splitINR(avgIncome)[0]}<span className="text-sm">.{splitINR(avgIncome)[1]}</span>
                </div>
                <p className="text-[11px] text-emerald-400 mt-1">
                  +9,8% <span className="text-zinc-600">compare to last month</span>
                </p>
              </div>
              <div>
                <p className="text-[11px] text-zinc-500 mb-1">Average expenses</p>
                <div className="text-xl font-semibold text-zinc-50">
                  {splitINR(avgExpenses)[0]}<span className="text-sm">.{splitINR(avgExpenses)[1]}</span>
                </div>
                <p className="text-[11px] text-amber-400 mt-1">
                  +8,7% <span className="text-zinc-600">compare to last month</span>
                </p>
              </div>
            </div>
          </div>
        </div>


        <div className="flex flex-col gap-4">


          <div className="bg-zinc-900/70 rounded-2xl border border-zinc-800 p-5 shadow-xl shadow-black/40">
            <p className="text-sm font-medium text-zinc-100 mb-3">All expenses</p>

            <div className="grid grid-cols-3 gap-2 pb-3 mb-4 border-b border-zinc-800">
              <div className="text-center">
                <p className="text-[10px] text-zinc-500 mb-1">Daily</p>
                <p className="text-xs font-medium text-zinc-100">{formatINR(dailyExp)}</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] text-zinc-500 mb-1">Weekly</p>
                <p className="text-xs font-medium text-zinc-100">{formatINR(weeklyExp)}</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] text-zinc-500 mb-1">Monthly</p>
                <p className="text-xs font-medium text-zinc-100">{formatINR(monthlyExp)}</p>
              </div>
            </div>


            <div className="relative w-[140px] h-[140px] mx-auto mb-3">
              <canvas ref={donutRef} width={140} height={140} />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <p className="text-[10px] text-zinc-500 leading-tight">
                  {topExpCat?.category ?? 'No expenses'}
                </p>
                <p className="text-xs font-semibold text-zinc-100 mt-0.5">
                  {formatINR(topExpCat ? num(topExpCat.total) : 0)}
                </p>
              </div>
            </div>


            <div className="space-y-1.5 px-1">
              {expCats.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-2">No expense breakdown yet</p>
              ) : (
                expCats.map((c, i) => (
                  <div key={`${c.category}-${i}`} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-zinc-500">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ background: EXPENSE_COLORS[i % EXPENSE_COLORS.length] }}
                      />
                      {c.category}
                    </span>
                    <span className="font-medium text-zinc-200">
                      {Math.round((num(c.total) / Math.max(num(summary?.totalExpenses), 1)) * 100)}%
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>




          <div className="bg-zinc-900/70 rounded-2xl border border-zinc-800 p-5 shadow-xl shadow-black/40">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-medium text-zinc-100">Transactions</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">Recent financial activity</p>
              </div>
            </div>
            <div className="space-y-3">
              {recent.slice(0, 4).map((r, i) => (
                <div key={r.id ?? i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold border
                      ${r.type === 'income'
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        : 'bg-red-500/15 text-red-400 border-red-500/30'}`}
                    >
                      {r.category.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-medium text-zinc-200 capitalize">{r.category}</p>
                      <p className="text-[10px] text-zinc-500">
                        {new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold
                    ${r.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}
                  >
                    {r.type === 'income' ? '+' : '-'}{formatINR(r.amount)}
                  </span>
                </div>
              ))}
              {recent.length === 0 && (
                <p className="text-xs text-zinc-500 text-center py-2">No recent activity</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}