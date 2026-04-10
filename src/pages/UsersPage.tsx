import { useEffect, useState } from 'react'
import api from '../lib/axios'
import { DataTable } from '../components/datatable/DataTable'

export interface User {
  id:     string
  name:   string
  email:  string
  role:   'viewer' | 'analyst' | 'admin'
  status: 'active' | 'inactive'
}

const ROLE_OPTIONS: User['role'][] = ['viewer', 'analyst', 'admin']

const roleColors: Record<User['role'], { bg: string; color: string; border: string }> = {
  admin:   { bg: 'rgba(139,92,246,0.14)', color: '#c4b5fd', border: 'rgba(139,92,246,0.28)' },
  analyst: { bg: 'rgba(56,189,248,0.12)', color: '#38bdf8', border: 'rgba(56,189,248,0.25)' },
  viewer:  { bg: '#27272a', color: '#a1a1aa', border: '#3f3f46' },
}

export default function UsersPage() {
  const [users,   setUsers]   = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')
  const [updatingRole,   setUpdatingRole]   = useState<string | null>(null)
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null)

  const fetchUsers = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get<{ users: User[] }>('/api/users')
      const list = res.data.users
      setUsers(Array.isArray(list) ? list.map(u => ({ ...u, id: String(u.id) })) : [])
    } catch {
      setError('Failed to load users.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [])

  const handleRoleChange = async (id: string, role: User['role']) => {
    setUpdatingRole(id)
    setUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u))
    try {
      await api.patch(`/api/users/${id}/role`, { role })
    } catch {
      fetchUsers()
      alert('Failed to update role.')
    } finally {
      setUpdatingRole(null)
    }
  }

  const handleStatusToggle = async (id: string, current: User['status']) => {
    setUpdatingStatus(id)
    const next: User['status'] = current === 'active' ? 'inactive' : 'active'
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: next } : u))
    try {
      await api.patch(`/api/users/${id}/status`, { status: next })
    } catch {
      fetchUsers()
      alert('Failed to update status.')
    } finally {
      setUpdatingStatus(null)
    }
  }

  const handleRowAction = (action: string, row: User) => {
    if (action === 'Activate')   handleStatusToggle(row.id, 'inactive')
    if (action === 'Deactivate') handleStatusToggle(row.id, 'active')
  }

  const usersColumns = [
    {
      key: 'name',
      label: 'User',
      render: (v: string) => {
        const initials = v.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2)
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
              border: '1px solid #3f3f46',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 700, fontSize: 11, flexShrink: 0,
            }}>{initials}</div>
            <span style={{ fontWeight: 600, color: '#f4f4f5', fontSize: 13 }}>{v}</span>
          </div>
        )
      },
    },
    {
      key: 'email',
      label: 'Email',
      render: (v: string) => (
        <span style={{ color: '#71717a', fontSize: 13, fontFamily: 'monospace' }}>{v}</span>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      sortable: false,
      render: (v: User['role'], row: User) => {
        const c = roleColors[v] ?? roleColors.viewer
        const isUpdating = updatingRole === row.id
        return (
          <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
            <select
              value={v}
              disabled={isUpdating}
              onChange={e => handleRoleChange(row.id, e.target.value as User['role'])}
              style={{
                appearance: 'none',
                WebkitAppearance: 'none',
                background: c.bg,
                color: c.color,
                border: `1px solid ${c.border}`,
                borderRadius: 999,
                padding: '4px 26px 4px 10px',
                fontSize: 12,
                fontWeight: 600,
                cursor: isUpdating ? 'wait' : 'pointer',
                outline: 'none',
                opacity: isUpdating ? 0.55 : 1,
                fontFamily: "'DM Sans', sans-serif",
                textTransform: 'capitalize',
              }}
            >
              {ROLE_OPTIONS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            <svg
              style={{
                position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                pointerEvents: 'none', opacity: 0.85,
              }}
              width="10" height="10" viewBox="0 0 10 10" fill="none"
            >
              <path d="M2 4l3 3 3-3" stroke={c.color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (v: User['status']) => {
        const isActive = v === 'active'
        return (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            background: isActive ? '#14281d' : '#27272a',
            color: isActive ? '#4ade80' : '#a1a1aa',
            borderRadius: 999, padding: '3px 10px',
            fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap',
            border: `1px solid ${isActive ? '#4ade8030' : '#3f3f46'}`,
            textTransform: 'capitalize',
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: '50%',
              background: isActive ? '#22c55e' : '#52525b', flexShrink: 0,
            }} />
            {v}
          </span>
        )
      },
    },
  ]

  const usersFilters = [
    { key: 'name',   label: 'Name',   type: 'text' },
    { key: 'email',  label: 'Email',  type: 'text' },
    { key: 'role',   label: 'Role',   type: 'select', options: ['viewer', 'analyst', 'admin'] },
    { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'] },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, height: '100%' }}>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#fff', margin: 0 }}>Users</h1>
          <p style={{ fontSize: 13, color: '#71717a', marginTop: 4 }}>
            {loading ? 'Loading…' : `${users.length} user${users.length !== 1 ? 's' : ''} registered`}
          </p>
        </div>
        <button
          onClick={fetchUsers}
          disabled={loading}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: '#18181b', color: '#a1a1aa',
            border: '1px solid #27272a', borderRadius: 10, padding: '9px 16px',
            fontSize: 13, fontWeight: 500, cursor: 'pointer',
            opacity: loading ? 0.5 : 1,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
            style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }}>
            <path d="M13 7A6 6 0 112.04 4.5M2 1v4h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          {loading ? 'Loading…' : 'Refresh'}
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {[
          { role: 'admin' as const,   desc: 'Full access' },
          { role: 'analyst' as const, desc: 'Dashboard + Records' },
          { role: 'viewer' as const,  desc: 'Records only' },
        ].map(item => {
          const rc = roleColors[item.role]
          return (
            <div
              key={item.role}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: '#18181b', border: '1px solid #27272a',
                borderRadius: 10, padding: '6px 12px',
              }}
            >
              <span style={{
                background: rc.bg,
                color: rc.color,
                border: `1px solid ${rc.border}`,
                borderRadius: 999,
                padding: '2px 9px',
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'capitalize',
              }}>
                {item.role}
              </span>
              <span style={{ fontSize: 12, color: '#52525b' }}>{item.desc}</span>
            </div>
          )
        })}
      </div>

      {error && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: '#2a1010', border: '1px solid rgba(248,113,113,0.25)',
          color: '#f87171', borderRadius: 10, padding: '10px 14px', fontSize: 13,
        }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
            <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.2" />
            <path d="M7 4.5v3M7 9v.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ background: '#18181b', borderRadius: 16, height: 300 }} />
      ) : (
        <DataTable
          title="User Management"
          subtitle="Manage user roles and access control"
          columns={usersColumns}
          data={users}
          filters={usersFilters}
          rowActions={(row: User) => [
            row.status === 'active' ? 'Deactivate' : 'Activate',
          ]}
          onRowAction={handleRowAction}
          itemsPerPageOpts={[10, 25, 50]}
        />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
