import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const RoleRoute = ({ allowedRoles = [] }) => {
  const { userRole, loading } = useAuth()

  if (loading) return <LoadingSpinner />
  if (!allowedRoles.includes(userRole)) return <Navigate to="/dashboard" replace />
  return <Outlet />
}

export default RoleRoute
