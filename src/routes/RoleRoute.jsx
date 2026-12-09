import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// pelindung halaman berdasarkan role (misal khusus admin)
const RoleRoute = ({ allowedRoles = [] }) => {
  const { userRole, loading } = useAuth()

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 animate-fade-in space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-slate-200" />
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    )
  }
  if (!allowedRoles.includes(userRole)) return <Navigate to="/dashboard" replace />
  return <Outlet />
}

export default RoleRoute
