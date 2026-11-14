import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function PublicOnlyRoute() {
  const { user, loading } = useAuth()
  if (loading) return <p className="p-6 text-center">Memuat...</p>
  return user ? <Navigate to="/" replace /> : <Outlet />
}