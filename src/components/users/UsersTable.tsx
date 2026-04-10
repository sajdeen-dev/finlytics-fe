import { useState } from 'react'
import type { User } from '../../pages/UsersPage'

interface Props {
  users:          User[]
  onRoleChange:   (id: string, role: User['role'])   => void
  onStatusToggle: (id: string, status: User['status']) => void
}

const ROLE_OPTIONS: User['role'][] = ['viewer', 'analyst', 'admin']

const roleStyles: Record<User['role'], string> = {
  admin:   'bg-purple-500/15 text-purple-400',
  analyst: 'bg-brand-500/15  text-brand-400',
  viewer:  'bg-slate-500/15  text-slate-400',
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function avatarColor(name: string): string {
  const colors = [
    'bg-violet-500/20 text-violet-300',
    'bg-sky-500/20    text-sky-300',
    'bg-emerald-500/20 text-emerald-300',
    'bg-amber-500/20  text-amber-300',
    'bg-rose-500/20   text-rose-300',
    'bg-indigo-500/20 text-indigo-300',
  ]
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffff
  return colors[hash % colors.length]
}

export default function UsersTable({ users, onRoleChange, onStatusToggle }: Props) {
  const [updatingRole,   setUpdatingRole]   = useState<string | null>(null)
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null)

  const handleRoleChange = async (id: string, role: User['role']) => {
    setUpdatingRole(id)
    await onRoleChange(id, role)
    setUpdatingRole(null)
  }

  const handleStatusToggle = async (id: string, current: User['status']) => {
    setUpdatingStatus(id)
    const next: User['status'] = current === 'active' ? 'inactive' : 'active'
    await onStatusToggle(id, next)
    setUpdatingStatus(null)
  }

  if (users.length === 0) {
    return (
      <div className="bg-surface-card border border-surface-border rounded-xl
                      px-5 py-16 flex flex-col items-center justify-center gap-3 text-center">
        <div className="w-10 h-10 rounded-full bg-surface flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-surface-muted"
               fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round"
                  d="M17 20h5v-2a4 4 0 00-5-3.87M9 20H4v-2a4 4 0
                     015-3.87m6-4a4 4 0 11-8 0 4 4 0 018 0zm6 0a4
                     4 0 11-2 0 4 4 0 012 0z" />
          </svg>
        </div>
        <div>
          <p className="text-slate-300 font-medium">No users found</p>
          <p className="text-surface-muted text-sm mt-0.5">Users will appear here once registered.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-surface-card border border-surface-border rounded-xl overflow-hidden">

      {/* ── Desktop table ── */}
      <div className="hidden sm:block overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-border">
              {['User', 'Email', 'Role', 'Status', 'Action'].map(h => (
                <th
                  key={h}
                  className={`px-5 py-3 text-xs font-medium text-surface-muted
                              uppercase tracking-wider
                              ${h === 'Action' || h === 'Status' ? 'text-right' : 'text-left'}`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-surface-border">
            {users.map(user => {
              const isUpdatingRole   = updatingRole   === user.id
              const isUpdatingStatus = updatingStatus === user.id
              const isActive         = user.status === 'active'

              return (
                <tr
                  key={user.id}
                  className={`hover:bg-surface/50 transition
                    ${isUpdatingRole || isUpdatingStatus ? 'opacity-60' : ''}`}
                >
                  {/* Avatar + Name */}
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center
                                       text-xs font-bold shrink-0 ${avatarColor(user.name)}`}>
                        {getInitials(user.name)}
                      </div>
                      <span className="text-slate-200 font-medium truncate max-w-[140px]">
                        {user.name}
                      </span>
                    </div>
                  </td>

                  {/* Email */}
                  <td className="px-5 py-3 text-surface-muted text-xs font-mono truncate max-w-[200px]">
                    {user.email}
                  </td>

                  {/* Role dropdown */}
                  <td className="px-5 py-3">
                    <div className="relative inline-block">
                      <select
                        value={user.role}
                        disabled={isUpdatingRole}
                        onChange={e => handleRoleChange(user.id, e.target.value as User['role'])}
                        className={`appearance-none pr-6 pl-2 py-1 rounded text-xs font-mono
                                    font-medium outline-none cursor-pointer transition
                                    border border-transparent hover:border-surface-border
                                    focus:border-brand-500 focus:ring-1 focus:ring-brand-500
                                    disabled:cursor-not-allowed
                                    ${roleStyles[user.role]}`}
                      >
                        {ROLE_OPTIONS.map(r => (
                          <option
                            key={r}
                            value={r}
                            className="bg-surface-card text-slate-200"
                          >
                            {r}
                          </option>
                        ))}
                      </select>
                      {/* Chevron icon */}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-3 h-3 absolute right-1 top-1/2 -translate-y-1/2
                                   pointer-events-none opacity-60"
                        fill="none" viewBox="0 0 24 24"
                        stroke="currentColor" strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </td>

                  {/* Status badge */}
                  <td className="px-5 py-3 text-right">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded
                                     text-xs font-medium
                                     ${isActive
                                       ? 'bg-emerald-500/15 text-emerald-400'
                                       : 'bg-slate-500/15   text-slate-400'
                                     }`}>
                      <span className={`w-1.5 h-1.5 rounded-full
                                        ${isActive ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                      {user.status}
                    </span>
                  </td>

                  {/* Toggle button */}
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleStatusToggle(user.id, user.status)}
                      disabled={isUpdatingStatus}
                      className={`text-xs px-3 py-1.5 rounded-md font-medium transition
                                  disabled:opacity-40 disabled:cursor-not-allowed
                                  ${isActive
                                    ? 'bg-slate-500/10 text-slate-400 hover:bg-red-500/10 hover:text-red-400'
                                    : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                                  }`}
                    >
                      {isUpdatingStatus
                        ? 'Updating…'
                        : isActive ? 'Deactivate' : 'Activate'
                      }
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* ── Mobile card list ── */}
      <ul className="sm:hidden divide-y divide-surface-border">
        {users.map(user => {
          const isUpdatingRole   = updatingRole   === user.id
          const isUpdatingStatus = updatingStatus === user.id
          const isActive         = user.status === 'active'

          return (
            <li
              key={user.id}
              className={`px-5 py-4 transition
                ${isUpdatingRole || isUpdatingStatus ? 'opacity-60' : ''}`}
            >
              {/* Top row: avatar + name + status badge */}
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center
                                   text-xs font-bold shrink-0 ${avatarColor(user.name)}`}>
                    {getInitials(user.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-slate-200 font-medium truncate">{user.name}</p>
                    <p className="text-xs text-surface-muted font-mono truncate">{user.email}</p>
                  </div>
                </div>

                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded
                                  text-xs font-medium shrink-0
                                  ${isActive
                                    ? 'bg-emerald-500/15 text-emerald-400'
                                    : 'bg-slate-500/15   text-slate-400'
                                  }`}>
                  <span className={`w-1.5 h-1.5 rounded-full
                                    ${isActive ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                  {user.status}
                </span>
              </div>

              {/* Bottom row: role dropdown + toggle button */}
              <div className="flex items-center justify-between gap-3">
                <div className="relative inline-block">
                  <select
                    value={user.role}
                    disabled={isUpdatingRole}
                    onChange={e => handleRoleChange(user.id, e.target.value as User['role'])}
                    className={`appearance-none pr-6 pl-2 py-1 rounded text-xs font-mono
                                font-medium outline-none cursor-pointer transition
                                border border-transparent hover:border-surface-border
                                focus:border-brand-500 disabled:cursor-not-allowed
                                ${roleStyles[user.role]}`}
                  >
                    {ROLE_OPTIONS.map(r => (
                      <option key={r} value={r} className="bg-surface-card text-slate-200">
                        {r}
                      </option>
                    ))}
                  </select>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-3 h-3 absolute right-1 top-1/2 -translate-y-1/2
                               pointer-events-none opacity-60"
                    fill="none" viewBox="0 0 24 24"
                    stroke="currentColor" strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>

                <button
                  onClick={() => handleStatusToggle(user.id, user.status)}
                  disabled={isUpdatingStatus}
                  className={`text-xs px-3 py-1.5 rounded-md font-medium transition
                              disabled:opacity-40 disabled:cursor-not-allowed
                              ${isActive
                                ? 'bg-slate-500/10 text-slate-400 hover:bg-red-500/10 hover:text-red-400'
                                : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                              }`}
                >
                  {isUpdatingStatus ? 'Updating…' : isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}