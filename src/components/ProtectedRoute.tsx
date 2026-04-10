import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

interface ProtectedRouteProps {
  roles?: Array<'viewer' | 'analyst' | 'admin'>
}

export default function ProtectedRoute({ roles }: ProtectedRouteProps) {
  const { isAuthenticated, role } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (roles && role && !roles.includes(role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return <Outlet />
}