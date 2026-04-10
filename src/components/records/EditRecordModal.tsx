import { useState, FormEvent, useEffect } from 'react'
import api from '../../lib/axios'
import type { Record } from '../../pages/DashboardPage'

interface Props {
  record:    Record
  onClose:   () => void
  onSuccess: () => void
}

interface FormData {
  amount:   string
  type:     'income' | 'expense'
  category: string
  date:     string
  notes:    string
}

interface FormErrors {
  amount?:   string
  category?: string
  date?:     string
}

function toDateInput(raw: string): string {
  try {
    return new Date(raw).toISOString().split('T')[0]
  } catch {
    return raw
  }
}

export default function EditRecordModal({ record, onClose, onSuccess }: Props) {
  const [form, setForm] = useState<FormData>({
    amount:   String(record.amount),
    type:     record.type,
    category: record.category,
    date:     toDateInput(record.date),
    notes:    record.notes ?? '',
  })
  const [errors,   setErrors]   = useState<FormErrors>({})
  const [apiError, setApiError] = useState('')
  const [loading,  setLoading]  = useState(false)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const validate = (): boolean => {
    const errs: FormErrors = {}
    const amt = parseFloat(form.amount)
    if (!form.amount || isNaN(amt) || amt <= 0) {
      errs.amount = 'Amount must be a positive number.'
    }
    if (!form.category.trim()) {
      errs.category = 'Category is required.'
    }
    if (!form.date) {
      errs.date = 'Date is required.'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleChange = (key: keyof FormData, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }))
    if (key in errors) {
      setErrors(prev => ({ ...prev, [key]: undefined }))
    }
  }

  const buildPatch = () => {
    const patch: Record<string, any> = {}
    const amt = parseFloat(form.amount)

    if (amt              !== record.amount)   patch.amount   = amt
    if (form.type        !== record.type)     patch.type     = form.type
    if (form.category.trim() !== record.category) patch.category = form.category.trim()
    if (form.date        !== toDateInput(record.date)) patch.date = form.date
    if ((form.notes.trim() || undefined) !== (record.notes ?? undefined)) {
      patch.notes = form.notes.trim() || undefined
    }
    return patch
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setApiError('')
    if (!validate()) return

    const patch = buildPatch()
    if (Object.keys(patch).length === 0) {
      onClose()
      return
    }

    setLoading(true)
    try {
      await api.patch(`/api/records/${record.id}`, patch)
      onSuccess()
    } catch (err: any) {
      setApiError(err.response?.data?.message ?? 'Failed to update record.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      aria-modal="true"
      role="dialog"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-surface-card border border-surface-border
                      rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border">
          <div>
            <h2 className="text-base font-semibold text-white">Edit Record</h2>
            <p className="text-xs text-surface-muted mt-0.5 font-mono">#{record.id}</p>
          </div>
          <button
            onClick={onClose}
            className="text-surface-muted hover:text-slate-200 transition rounded-md p-1
                       hover:bg-surface"
            aria-label="Close"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none"
                 viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">

          {/* API error */}
          {apiError && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400
                            text-sm rounded-lg px-4 py-3">
              {apiError}
            </div>
          )}

          {/* Type toggle */}
          <div>
            <label className="block text-xs font-medium text-surface-muted
                               uppercase tracking-wider mb-1.5">
              Type
            </label>
            <div className="flex rounded-lg overflow-hidden border border-surface-border">
              {(['expense', 'income'] as const).map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleChange('type', t)}
                  className={`flex-1 py-2 text-sm font-medium transition capitalize
                    ${form.type === t
                      ? t === 'income'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-red-500/20     text-red-400'
                      : 'bg-surface text-surface-muted hover:text-slate-200'
                    }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-medium text-surface-muted
                               uppercase tracking-wider mb-1.5">
              Amount
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-muted text-sm font-medium" aria-hidden>
                ₹
              </span>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={e => handleChange('amount', e.target.value)}
                className={`w-full bg-surface border text-slate-100 placeholder-surface-muted
                            rounded-lg pl-9 pr-4 py-2.5 text-sm outline-none transition
                            focus:ring-1 focus:ring-brand-500
                            ${errors.amount
                              ? 'border-red-500/60 focus:border-red-500'
                              : 'border-surface-border focus:border-brand-500'
                            }`}
              />
            </div>
            {errors.amount && (
              <p className="text-red-400 text-xs mt-1">{errors.amount}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-medium text-surface-muted
                               uppercase tracking-wider mb-1.5">
              Category
            </label>
            <input
              type="text"
              value={form.category}
              onChange={e => handleChange('category', e.target.value)}
              className={`w-full bg-surface border text-slate-100 placeholder-surface-muted
                          rounded-lg px-4 py-2.5 text-sm outline-none transition
                          focus:ring-1 focus:ring-brand-500
                          ${errors.category
                            ? 'border-red-500/60 focus:border-red-500'
                            : 'border-surface-border focus:border-brand-500'
                          }`}
            />
            {errors.category && (
              <p className="text-red-400 text-xs mt-1">{errors.category}</p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-medium text-surface-muted
                               uppercase tracking-wider mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={form.date}
              onChange={e => handleChange('date', e.target.value)}
              className={`w-full bg-surface border text-slate-100
                          rounded-lg px-4 py-2.5 text-sm outline-none transition
                          focus:ring-1 focus:ring-brand-500 [color-scheme:dark]
                          ${errors.date
                            ? 'border-red-500/60 focus:border-red-500'
                            : 'border-surface-border focus:border-brand-500'
                          }`}
            />
            {errors.date && (
              <p className="text-red-400 text-xs mt-1">{errors.date}</p>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-surface-muted
                               uppercase tracking-wider mb-1.5">
              Notes
              <span className="ml-1 normal-case text-surface-muted font-normal">(optional)</span>
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={e => handleChange('notes', e.target.value)}
              className="w-full bg-surface border border-surface-border text-slate-100
                         placeholder-surface-muted rounded-lg px-4 py-2.5 text-sm outline-none
                         focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition
                         resize-none"
            />
          </div>

          {/* Footer */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg text-sm font-medium text-surface-muted
                         bg-surface hover:text-slate-200 border border-surface-border
                         hover:border-slate-600 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white
                         bg-brand-500 hover:bg-brand-600 disabled:opacity-50
                         disabled:cursor-not-allowed transition"
            >
              {loading ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}