import { useState } from 'react'
import type { Record } from '../../pages/DashboardPage'
import { formatINR } from '../../lib/currency'
import EditRecordModal from './EditRecordModal'

interface Props {
  records:   Record[]
  isAdmin:   boolean
  onDelete:  (id: string) => void
  onRefresh: () => void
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

function buildSparkHistory(record: Record, allRecords: Record[]): number[] {
  const same = allRecords
    .filter(r => r.category === record.category && r.type === record.type)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-7)
    .map(r => r.amount)

  if (same.length < 2) return [same[0] ?? record.amount, record.amount]
  return same
}

function Sparkline({
  values,
  type,
}: {
  values: number[]
  type: 'income' | 'expense'
}) {
  const W = 80
  const H = 28
  const pad = 2
  const max = Math.max(...values)
  const min = Math.min(...values)
  const range = max - min || 1
  const color = type === 'income' ? '#16a34a' : '#dc2626'

  const points = values
    .map((v, i) => {
      const x = pad + (i / (values.length - 1)) * (W - pad * 2)
      const y = H - pad - ((v - min) / range) * (H - pad * 2)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      style={{ display: 'block' }}
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

function changePct(values: number[]): number | null {
  const first = values[0]
  const last  = values[values.length - 1]
  if (!first) return null
  return ((last - first) / first) * 100
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const AVATAR_COLORS: { bg: string; text: string }[] = [
  { bg: '#bbf7d0', text: '#15803d' },
  { bg: '#bae6fd', text: '#0369a1' },
  { bg: '#fecaca', text: '#b91c1c' },
  { bg: '#fed7aa', text: '#c2410c' },
  { bg: '#ddd6fe', text: '#6d28d9' },
  { bg: '#fef3c7', text: '#b45309' },
  { bg: '#a7f3d0', text: '#065f46' },
  { bg: '#ffe4e6', text: '#9f1239' },
  { bg: '#ccfbf1', text: '#0f766e' },
  { bg: '#bfdbfe', text: '#1d4ed8' },
]

function avatarColor(name: string) {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffff
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

export default function RecordsTable({ records, isAdmin, onDelete, onRefresh }: Props) {
  const [editRecord,    setEditRecord]    = useState<Record | null>(null)
  const [deletingId,    setDeletingId]    = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const handleDeleteClick = (id: string) => setConfirmDelete(id)

  const handleDeleteConfirm = async (id: string) => {
    setDeletingId(id)
    setConfirmDelete(null)
    await onDelete(id)
    setDeletingId(null)
  }

  if (records.length === 0) {
    return (
      <div className="bg-surface-card border border-surface-border rounded-xl px-5 py-16
                      flex flex-col items-center justify-center text-center gap-3">
        <div className="w-10 h-10 rounded-full bg-surface flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-surface-muted"
               fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1
                     2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1
                     .293.707V19a2 2 0 0 1-2 2z" />
          </svg>
        </div>
        <div>
          <p className="text-slate-300 font-medium">No records found</p>
          <p className="text-surface-muted text-sm mt-0.5">Try adjusting your filters.</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="bg-surface-card border border-surface-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm" style={{ minWidth: 860 }}>
            <thead>
              <tr className="border-b border-surface-border">
                {/* # */}
                <th className="text-left px-4 py-3 text-xs font-medium text-surface-muted
                               uppercase tracking-wider w-10">
                  #
                </th>
                {/* Name */}
                <th className="text-left px-4 py-3 text-xs font-medium text-surface-muted
                               uppercase tracking-wider">
                  Name
                </th>
                {/* Amount */}
                <th className="text-right px-4 py-3 text-xs font-medium text-surface-muted
                               uppercase tracking-wider">
                  Amount
                </th>
                {/* Type */}
                <th className="text-left px-4 py-3 text-xs font-medium text-surface-muted
                               uppercase tracking-wider">
                  Type
                </th>
                {/* Category */}
                <th className="text-left px-4 py-3 text-xs font-medium text-surface-muted
                               uppercase tracking-wider">
                  Category
                </th>
                {/* Date */}
                <th className="text-left px-4 py-3 text-xs font-medium text-surface-muted
                               uppercase tracking-wider">
                  Date
                </th>
                {/* Notes */}
                <th className="text-left px-4 py-3 text-xs font-medium text-surface-muted
                               uppercase tracking-wider">
                  Notes
                </th>
                {/* Change */}
                <th className="text-right px-4 py-3 text-xs font-medium text-surface-muted
                               uppercase tracking-wider">
                  Change
                </th>
                {/* Sparkline */}
                <th className="text-right px-4 py-3 text-xs font-medium text-surface-muted
                               uppercase tracking-wider">
                  Last 7 days
                </th>
                {/* Actions (admin) */}
                {isAdmin && (
                  <th className="text-right px-4 py-3 text-xs font-medium text-surface-muted
                                 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-surface-border">
              {records.map((record, i) => {
                const isIncome   = record.type === 'income'
                const isDeleting = deletingId === record.id
                const history    = buildSparkHistory(record, records)
                const pct        = changePct(history)
                const av         = avatarColor(record.category)

                return (
                  <tr
                    key={record.id ?? i}
                    className={`hover:bg-surface/50 transition ${isDeleting ? 'opacity-40' : ''}`}
                  >
                    {/* Rank */}
                    <td className="px-4 py-3 text-surface-muted text-xs font-mono">
                      {i + 1}
                    </td>

                    {/* Name + avatar */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center
                                     text-xs font-bold shrink-0"
                          style={{ background: av.bg, color: av.text }}
                        >
                          {getInitials(record.category)}
                        </div>
                        <div className="flex items-baseline gap-1">
                          <span className="text-slate-200 font-medium capitalize">
                            {record.category}
                          </span>
                          <span className="text-surface-muted text-xs font-mono uppercase">
                            {record.category.slice(0, 4).toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Amount */}
                    <td className={`px-4 py-3 text-right font-mono font-semibold
                      ${isIncome ? 'text-emerald-400' : 'text-red-400'}`}
                    >
                      {isIncome ? '+' : '-'}{formatINR(record.amount)}
                    </td>

                    {/* Type badge */}
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded
                                        text-xs font-medium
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

                    {/* Category */}
                    <td className="px-4 py-3 text-surface-muted text-xs capitalize">
                      {record.category}
                    </td>

                    {/* Date */}
                    <td className="px-4 py-3 text-surface-muted text-xs font-mono whitespace-nowrap">
                      {formatDate(record.date)}
                    </td>

                    {/* Notes */}
                    <td className="px-4 py-3 text-surface-muted text-xs max-w-[160px] truncate">
                      {record.notes ?? '—'}
                    </td>

                    {/* % Change */}
                    <td className="px-4 py-3 text-right">
                      {pct === null ? (
                        <span className="text-surface-muted text-xs">—</span>
                      ) : pct >= 0 ? (
                        <span className="text-emerald-400 text-xs font-mono font-medium">
                          ▲ {pct.toFixed(2)}%
                        </span>
                      ) : (
                        <span className="text-red-400 text-xs font-mono font-medium">
                          ▼ {Math.abs(pct).toFixed(2)}%
                        </span>
                      )}
                    </td>

                    {/* Sparkline */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end">
                        <Sparkline values={history} type={record.type} />
                      </div>
                    </td>

                    {/* Actions */}
                    {isAdmin && (
                      <td className="px-4 py-3 text-right">
                        {confirmDelete === record.id ? (
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-xs text-surface-muted">Sure?</span>
                            <button
                              onClick={() => handleDeleteConfirm(record.id)}
                              className="text-xs px-2 py-1 rounded bg-red-500/20 text-red-400
                                         hover:bg-red-500/30 transition font-medium"
                            >
                              Yes
                            </button>
                            <button
                              onClick={() => setConfirmDelete(null)}
                              className="text-xs px-2 py-1 rounded bg-surface text-surface-muted
                                         hover:text-slate-200 transition font-medium"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setEditRecord(record)}
                              className="text-xs px-2.5 py-1 rounded bg-surface text-surface-muted
                                         hover:text-slate-200 hover:bg-slate-700 transition font-medium"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteClick(record.id)}
                              disabled={isDeleting}
                              className="text-xs px-2.5 py-1 rounded bg-red-500/10 text-red-400
                                         hover:bg-red-500/20 transition font-medium
                                         disabled:opacity-40"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit modal */}
      {editRecord && (
        <EditRecordModal
          record={editRecord}
          onClose={() => setEditRecord(null)}
          onSuccess={() => {
            setEditRecord(null)
            onRefresh()
          }}
        />
      )}
    </>
  )
}