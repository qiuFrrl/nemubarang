import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/ui/LoadingSpinner'

// pelindung halaman login/register supaya user yang sudah login langsung dialihkan ke dashboard
const PublicOnlyRoute = () => {
  const { user, loading } = useAuth()

  if (loading) return <LoadingSpinner />
  if (user) return <Navigate to="/dashboard" replace />
  return <Outlet />
}

export default PublicOnlyRoute