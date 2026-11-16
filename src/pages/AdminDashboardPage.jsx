import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import {
  Users,
  FileText,
  ShieldAlert,
  ClipboardCheck,
  RefreshCw,
  ArrowRight,
} from 'lucide-react'
import Button from '../components/ui/Button'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const AdminCard = ({ icon: Icon, title, value, description, color = 'blue' }) => {
  const colors = {
    blue: 'bg-blue-100 text-blue-600',
    amber: 'bg-amber-100 text-amber-600',
    green: 'bg-green-100 text-green-600',
    red: 'bg-red-100 text-red-600',
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${colors[color]}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-gray-600">{description}</p>
    </div>
  )
}

const AdminDashboardPage = () => {
  const [stats, setStats] = useState({
    totalItems: 0,
    totalUsers: 0,
    pendingClaims: 0,
    totalClaims: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchStats = async () => {
    setLoading(true)
    setError(null)

    try {
      const [itemsRes, usersRes, pendingRes, claimsRes] = await Promise.all([
        supabase.from('items').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('claims').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('claims').select('id', { count: 'exact', head: true }),
      ])

      if (itemsRes.error) throw itemsRes.error
      if (usersRes.error) throw usersRes.error
      if (pendingRes.error) throw pendingRes.error
      if (claimsRes.error) throw claimsRes.error

      setStats({
        totalItems: itemsRes.count ?? 0,
        totalUsers: usersRes.count ?? 0,
        pendingClaims: pendingRes.count ?? 0,
        totalClaims: claimsRes.count ?? 0,
      })
    } catch (err) {
      setError(err.message || 'Gagal memuat statistik.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <LoadingSpinner />
        <p className="mt-4 text-sm text-gray-500">Memuat data admin...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-red-600 font-medium">{error}</p>
        <Button variant="outline" className="mt-4" onClick={fetchStats}>
          <RefreshCw className="h-4 w-4" />
          Coba Lagi
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Kelola laporan dan pengguna platform NemuBarang.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <AdminCard
          icon={FileText}
          title="Total Laporan"
          value={stats.totalItems}
          description="Laporan barang yang diterima"
          color="blue"
        />
        <AdminCard
          icon={Users}
          title="Total Pengguna"
          value={stats.totalUsers}
          description="Pengguna terdaftar"
          color="green"
        />
        <AdminCard
          icon={ShieldAlert}
          title="Klaim Pending"
          value={stats.pendingClaims}
          description="Menunggu verifikasi admin"
          color="amber"
        />
        <AdminCard
          icon={ClipboardCheck}
          title="Total Klaim"
          value={stats.totalClaims}
          description="Semua klaim yang masuk"
          color="red"
        />
      </div>

      {/* Quick Actions */}
      <div className="mt-10">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Aksi Cepat</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            to="/admin/claims"
            className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                <ShieldAlert className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Verifikasi Klaim</p>
                <p className="text-sm text-gray-500">
                  {stats.pendingClaims} klaim menunggu
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-gray-400" />
          </Link>

          <Link
            to="/admin/users"
            className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                <Users className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Manajemen Pengguna</p>
                <p className="text-sm text-gray-500">
                  {stats.totalUsers} pengguna terdaftar
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-gray-400" />
          </Link>

          <Link
            to="/items"
            className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Lihat Semua Barang</p>
                <p className="text-sm text-gray-500">
                  {stats.totalItems} laporan barang
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-gray-400" />
          </Link>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboardPage
