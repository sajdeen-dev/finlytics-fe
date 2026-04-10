import { Routes, Route, Navigate } from 'react-router-dom'

import ProtectedRoute  from './components/ProtectedRoute'
import AppLayout       from './components/layout/AppLayout'

import LoginPage       from './pages/LoginPage'
import RegisterPage    from './pages/RegisterPage'
import DashboardPage   from './pages/DashboardPage'
import RecordsPage     from './pages/RecordsPage'
import UsersPage       from './pages/UsersPage'

export default function App() {
  return (
    <div className="min-h-full w-full min-w-0 bg-black">
    <Routes>
      {/* ── Public routes ── */}
      <Route path="/login"    element={<LoginPage />}    />
      <Route path="/register" element={<RegisterPage />} />

      {/* ── Authenticated routes (any role) ── */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>

          {/* All authenticated roles */}
          <Route
            path="/records"
            element={<RecordsPage />}
          />

          {/* Analyst + Admin only */}
          <Route element={<ProtectedRoute roles={['analyst', 'admin']} />}>
            <Route path="/dashboard" element={<DashboardPage />} />
          </Route>

          {/* Admin only */}
          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="/users" element={<UsersPage />} />
          </Route>

          {/* Unauthorized page */}
          <Route
            path="/unauthorized"
            element={<UnauthorizedPage />}
          />
        </Route>
      </Route>

      {/* ── Fallback redirects ── */}
      <Route path="/"  element={<Navigate to="/login" replace />} />
      <Route path="*"  element={<Navigate to="/login" replace />} />
    </Routes>
    </div>
  )
}

/* ── Inline unauthorized page ── */
function UnauthorizedPage() {
  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 bg-black text-center text-zinc-100">
      <div className="w-14 h-14 rounded-2xl bg-red-500/10 flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-red-400"
             fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374
                   1.948 3.374h14.71c1.73 0 2.813-1.874
                   1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898
                   0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
      </div>

      <div>
        <h1 className="text-xl font-bold text-white">Access Denied</h1>
        <p className="mt-1 max-w-xs text-sm text-zinc-500">
          You don't have permission to view this page.
          Contact an admin if you think this is a mistake.
        </p>
      </div>

      <a
        href="/records"
        className="mt-2 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm font-medium
                   text-zinc-200 transition hover:border-zinc-600 hover:text-white"
      >
        Go to Records
      </a>
    </div>
  )
}