import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import {
  Package,
  Eye,
  ClipboardList,
  Plus,
  ArrowRight,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  PackageSearch,
} from 'lucide-react'
import Button from '../components/ui/Button'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import WeatherWidget from '../components/common/WeatherWidget'

const roleLabels = {
  user: 'User',
  admin: 'Admin',
}

const DashboardCard = ({ icon: Icon, title, value, description, color = 'blue' }) => {
  const colors = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    yellow: 'bg-yellow-100 text-yellow-600',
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

const STATUS_ICON = {
  pending: Clock,
  approved: CheckCircle2,
  rejected: XCircle,
}

const STATUS_COLOR = {
  pending: 'text-yellow-500',
  approved: 'text-green-500',
  rejected: 'text-red-500',
}

const STATUS_LABEL = {
  pending: 'Menunggu',
  approved: 'Disetujui',
  rejected: 'Ditolak',
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const DashboardPage = () => {
  const { user, profile, userRole } = useAuth()

  const [stats, setStats] = useState({
    lostItems: 0,
    foundItems: 0,
    pendingClaims: 0,
  })
  const [recentItems, setRecentItems] = useState([])
  const [recentClaims, setRecentClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchDashboardData = async () => {
    setLoading(true)
    setError(null)

    try {
      const [lostRes, foundRes, claimsRes, itemsRes, claimsListRes] = await Promise.all([
        // Count user's lost items
        supabase
          .from('items')
          .select('id', { count: 'exact', head: true })
          .eq('finder_id', user.id)
          .eq('type', 'lost'),
        // Count user's found items
        supabase
          .from('items')
          .select('id', { count: 'exact', head: true })
          .eq('finder_id', user.id)
          .eq('type', 'found'),
        // Count user's pending claims
        supabase
          .from('claims')
          .select('id', { count: 'exact', head: true })
          .eq('claimant_id', user.id)
          .eq('status', 'pending'),
        // Get user's 3 most recent items
        supabase
          .from('items')
          .select('id, title, type, kategori, status, created_at')
          .eq('finder_id', user.id)
          .order('created_at', { ascending: false })
          .limit(3),
        // Get user's 3 most recent claims
        supabase
          .from('claims')
          .select('id, status, created_at, items(id, title)')
          .eq('claimant_id', user.id)
          .order('created_at', { ascending: false })
          .limit(3),
      ])

      if (lostRes.error) throw lostRes.error
      if (foundRes.error) throw foundRes.error
      if (claimsRes.error) throw claimsRes.error

      setStats({
        lostItems: lostRes.count ?? 0,
        foundItems: foundRes.count ?? 0,
        pendingClaims: claimsRes.count ?? 0,
      })

      setRecentItems(itemsRes.data ?? [])
      setRecentClaims(claimsListRes.data ?? [])
    } catch (err) {
      setError(err.message || 'Gagal memuat data dashboard.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) fetchDashboardData()
  }, [user])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <LoadingSpinner />
        <p className="mt-4 text-sm text-gray-500">Memuat dashboard...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-red-600 font-medium">{error}</p>
        <Button variant="outline" className="mt-4" onClick={fetchDashboardData}>
          <RefreshCw className="h-4 w-4" />
          Coba Lagi
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Selamat datang, <span className="font-medium">{profile?.full_name || user?.email}</span>!
            Kamu login sebagai{' '}
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
              {roleLabels[userRole] ?? userRole ?? 'User'}
            </span>
          </p>
        </div>
        <Link to="/items/create">
          <Button>
            <Plus className="h-4 w-4" />
            Laporkan Barang
          </Button>
        </Link>
      </div>

      {/* Weather Widget */}
      <div className="mb-8">
        <WeatherWidget />
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardCard
          icon={Package}
          title="Barang Hilang"
          value={stats.lostItems}
          description="Laporan barang hilang kamu"
          color="red"
        />
        <DashboardCard
          icon={Eye}
          title="Barang Temuan"
          value={stats.foundItems}
          description="Barang temuan yang kamu laporkan"
          color="green"
        />
        <DashboardCard
          icon={ClipboardList}
          title="Klaim Pending"
          value={stats.pendingClaims}
          description="Klaim yang menunggu verifikasi"
          color="yellow"
        />
      </div>

      {/* Recent Activity */}
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        {/* Recent Items */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="text-base font-semibold text-gray-900">Laporan Terbaru</h2>
            <Link to="/items" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              Lihat Semua <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {recentItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <PackageSearch className="h-10 w-10 text-gray-300" />
              <p className="mt-2 text-sm text-gray-500">Belum ada laporan barang.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentItems.map((item) => (
                <Link
                  key={item.id}
                  to={`/items/${item.id}`}
                  className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{item.title}</p>
                    <p className="text-xs text-gray-500">
                      {item.type === 'found' ? 'Ditemukan' : 'Hilang'} • {item.kategori} • {formatDate(item.created_at)}
                    </p>
                  </div>
                  <span className={`ml-3 flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                    item.status === 'open'
                      ? 'bg-green-100 text-green-700'
                      : item.status === 'claimed'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-100 text-gray-500'
                  }`}>
                    {item.status === 'open' ? 'Tersedia' : item.status === 'claimed' ? 'Diklaim' : 'Diserahkan'}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Claims */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="text-base font-semibold text-gray-900">Klaim Terbaru</h2>
            <Link to="/my-claims" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              Lihat Semua <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {recentClaims.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <ClipboardList className="h-10 w-10 text-gray-300" />
              <p className="mt-2 text-sm text-gray-500">Belum ada klaim yang diajukan.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentClaims.map((claim) => {
                const StatusIcon = STATUS_ICON[claim.status] ?? Clock
                const statusColor = STATUS_COLOR[claim.status] ?? 'text-gray-500'
                const statusLabel = STATUS_LABEL[claim.status] ?? claim.status

                return (
                  <Link
                    key={claim.id}
                    to="/my-claims"
                    className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {claim.items?.title ?? 'Barang tidak tersedia'}
                      </p>
                      <p className="text-xs text-gray-500">{formatDate(claim.created_at)}</p>
                    </div>
                    <span className={`ml-3 flex-shrink-0 flex items-center gap-1 text-xs font-medium ${statusColor}`}>
                      <StatusIcon className="h-3.5 w-3.5" />
                      {statusLabel}
                    </span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
