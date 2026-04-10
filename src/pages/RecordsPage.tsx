import { useEffect, useState, useCallback } from 'react'
import api from '../lib/axios'
import { useAuth } from '../context/AuthContext'
import { DataTable } from '../components/datatable/DataTable'
import AddRecordModal from '../components/records/AddRecordModal'
import EditRecordModal from '../components/records/EditRecordModal'
import type { Record } from '../pages/DashboardPage'
import { formatINR } from '../lib/currency'

function formatDate(raw: string): string {
  try {
    return new Date(raw).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
    })
  } catch {
    return raw
  }
}

const RECORDS_COLUMNS = [
  {
    key: 'category',
    label: 'Category',
    render: (v: string) => (
      <span style={{ fontWeight: 600, color: '#f4f4f5', fontSize: 13, textTransform: 'capitalize' }}>{v}</span>
    ),
  },
  {
    key: 'amount',
    label: 'Amount',
    render: (v: number, row: Record) => (
      <span style={{
        fontWeight: 700, fontFamily: 'monospace',
        color: row.type === 'income' ? '#4ade80' : '#f87171',
      }}>
        {row.type === 'income' ? '+' : '-'}{formatINR(v)}
      </span>
    ),
  },
  {
    key: 'type',
    label: 'Type',
    render: (v: string) => {
      const isIncome = v === 'income'
      return (
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          background: isIncome ? '#14281d' : '#2a1a1a',
          color: isIncome ? '#4ade80' : '#f87171',
          borderRadius: 999, padding: '3px 10px',
          fontSize: 12, fontWeight: 600,
          whiteSpace: 'nowrap',
          border: `1px solid ${isIncome ? '#4ade8030' : '#f8717130'}`,
        }}>
          <span style={{
            width: 6, height: 6, borderRadius: '50%',
            background: isIncome ? '#22c55e' : '#ef4444', flexShrink: 0,
          }} />
          {v}
        </span>
      )
    },
  },
  {
    key: 'date',
    label: 'Date',
    render: (v: string) => (
      <span style={{ color: '#71717a', fontSize: 13, fontFamily: 'monospace' }}>{formatDate(v)}</span>
    ),
  },
  {
    key: 'notes',
    label: 'Notes',
    sortable: false,
    render: (v: string) => (
      <span style={{
        color: '#52525b', fontSize: 12,
        display: 'block', maxWidth: 180,
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>{v ?? '—'}</span>
    ),
  },
]

const RECORDS_FILTERS = [
  { key: 'type',     label: 'Type',     type: 'select', options: ['income', 'expense'] },
  { key: 'category', label: 'Category', type: 'text' },
  { key: 'date',     label: 'Date',     type: 'date' },
]

export default function RecordsPage() {
  const { role } = useAuth()
  const isAdmin    = role === 'admin'
  const isAnalyst  = role === 'analyst'
  const canWrite   = isAdmin

  const [records,    setRecords]    = useState<Record[]>([])
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState('')
  const [showAdd,    setShowAdd]    = useState(false)
  const [editRecord, setEditRecord] = useState<Record | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const fetchRecords = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get<{ records: Record[] }>('/api/records')
      setRecords(res.data.records)
    } catch {
      setError('Failed to load records.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchRecords() }, [fetchRecords])

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/api/records/${id}`)
      setRecords(prev => prev.filter(r => r.id !== id))
    } catch {
      alert('Failed to delete record.')
    }
  }

  const handleRowAction = (action: string, row: Record) => {
    if (action === 'Edit') setEditRecord(row)
    if (action === 'Delete') setConfirmDelete(row.id)
  }

  const rowActions = canWrite ? ['Edit', 'Delete'] : []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, height: '100%' }}>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: '#fff', margin: 0 }}>Records</h1>
            <p style={{ fontSize: 13, color: '#71717a', marginTop: 4 }}>
              {loading ? 'Loading…' : `${records.length} record${records.length !== 1 ? 's' : ''} found`}
            </p>
          </div>
  
        </div>
        {canWrite && (
          <button
            onClick={() => setShowAdd(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: '#22c55e', color: '#fff',
              border: 'none', borderRadius: 10, padding: '9px 16px',
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            Add Record
          </button>
        )}
      </div>

      {error && (
        <div style={{
          background: '#fef2f2', border: '1px solid #fecaca',
          color: '#991b1b', borderRadius: 10, padding: '10px 16px', fontSize: 13,
        }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ background: '#18181b', borderRadius: 16, height: 300, animation: 'pulse 1s infinite' }} />
      ) : (
        <DataTable
          title="Financial Records"
          subtitle="All income and expense entries"
          columns={RECORDS_COLUMNS}
          data={records}
          filters={RECORDS_FILTERS}
          rowActions={rowActions}
          onRowAction={handleRowAction}
          itemsPerPageOpts={[10, 25, 50]}
        />
      )}

      {confirmDelete && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
        }}>
          <div style={{
            background: '#fff', borderRadius: 16, padding: '28px 32px',
            boxShadow: '0 8px 40px rgba(0,0,0,.2)', textAlign: 'center', minWidth: 300,
          }}>
            <p style={{ fontSize: 15, fontWeight: 600, color: '#111', marginBottom: 8 }}>Delete this record?</p>
            <p style={{ fontSize: 13, color: '#9ca3af', marginBottom: 20 }}>This action cannot be undone.</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button
                onClick={() => { handleDelete(confirmDelete); setConfirmDelete(null) }}
                style={{
                  background: '#ef4444', color: '#fff', border: 'none',
                  borderRadius: 8, padding: '8px 20px', fontWeight: 600, cursor: 'pointer', fontSize: 13,
                }}
              >Delete</button>
              <button
                onClick={() => setConfirmDelete(null)}
                style={{
                  background: '#f3f4f6', color: '#374151', border: 'none',
                  borderRadius: 8, padding: '8px 20px', fontWeight: 600, cursor: 'pointer', fontSize: 13,
                }}
              >Cancel</button>
            </div>
          </div>
        </div>
      )}

      {canWrite && showAdd && (
        <AddRecordModal
          onClose={() => setShowAdd(false)}
          onSuccess={() => { setShowAdd(false); fetchRecords() }}
        />
      )}

      {canWrite && editRecord && (
        <EditRecordModal
          record={editRecord}
          onClose={() => setEditRecord(null)}
          onSuccess={() => { setEditRecord(null); fetchRecords() }}
        />
      )}
    </div>
  )
}
