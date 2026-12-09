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
  TrendingUp,
  PackageCheck,
  X,
} from 'lucide-react'
import Button from '../components/ui/Button'
import { DashboardSkeleton } from '../components/ui/Skeleton'

const roleLabels = {
  user: 'User',
  admin: 'Admin',
}

// komponen kartu angka statistik ringkas di dashboard user
const DashboardCard = ({ icon: Icon, title, value, description, color = 'bg-blue-600' }) => {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-0.5">
      <div className="flex items-center gap-4">
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color} shadow-sm`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-gray-500">{description}</p>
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
  const [poskoUpdate, setPoskoUpdate] = useState(null)
  const [dismissedPickupIds, setDismissedPickupIds] = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // ambil semua ringkasan laporan, klaim terbaru, dan notifikasi barang posko sekaligus
  const fetchDashboardData = async () => {
    setLoading(true)
    setError(null)

    try {
      const [lostRes, foundRes, claimsRes, itemsRes, claimsListRes, poskoUpdateRes] = await Promise.all([
        supabase
          .from('items')
          .select('id', { count: 'exact', head: true })
          .eq('finder_id', user.id)
          .eq('type', 'lost'),
        supabase
          .from('items')
          .select('id', { count: 'exact', head: true })
          .eq('finder_id', user.id)
          .eq('type', 'found'),
        supabase
          .from('claims')
          .select('id', { count: 'exact', head: true })
          .eq('claimant_id', user.id)
          .eq('status', 'pending'),
        supabase
          .from('items')
          .select('id, title, type, kategori, status, created_at')
          .eq('finder_id', user.id)
          .order('created_at', { ascending: false })
          .limit(3),
        supabase
          .from('claims')
          .select('id, status, created_at, items(id, title, status)')
          .eq('claimant_id', user.id)
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('items')
          .select('id, title')
          .eq('finder_id', user.id)
          .eq('type', 'lost')
          .eq('status', 'claimed')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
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
      const update = poskoUpdateRes.data ?? null
      const notificationKey = update ? `posko-update-dismissed-${user.id}-${update.id}` : null
      setPoskoUpdate(notificationKey && localStorage.getItem(notificationKey) ? null : update)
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
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-in">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="h-8 w-44 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-4 w-60 animate-pulse rounded bg-slate-100" />
          </div>
          <div className="h-10 w-36 animate-pulse rounded-xl bg-slate-200" />
        </div>
        <DashboardSkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center animate-fade-in">
        <p className="text-red-600 font-medium">{error}</p>
        <Button variant="outline" className="mt-4" onClick={fetchDashboardData}>
          <RefreshCw className="h-4 w-4" />
          Coba Lagi
        </Button>
      </div>
    )
  }

  const readyPickupClaims = recentClaims.filter(
    (c) =>
      c.status === 'approved' &&
      c.items &&
      c.items.status !== 'returned' &&
      !dismissedPickupIds.has(c.id) &&
      localStorage.getItem(`ready-pickup-dismissed-${user.id}-${c.id}`) !== 'true'
  )

  // tutup banner info klaim disetujui agar tidak muncul lagi untuk barang ini
  const dismissReadyPickup = (claimId) => {
    localStorage.setItem(`ready-pickup-dismissed-${user.id}-${claimId}`, 'true')
    setDismissedPickupIds((ids) => new Set([...ids, claimId]))
  }

  // tutup banner notifikasi barang sudah di posko satpam
  const dismissPoskoUpdate = () => {
    if (!poskoUpdate) return
    localStorage.setItem(`posko-update-dismissed-${user.id}-${poskoUpdate.id}`, 'true')
    setPoskoUpdate(null)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-in">
      {/* bagian header judul dashboard dan tombol lapor barang */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white shadow-sm">
              {roleLabels[userRole] ?? userRole ?? 'User'}
            </span>
          </div>
          <p className="mt-2 text-gray-500">
            Selamat datang kembali, <span className="font-semibold text-gray-700">{profile?.full_name || user?.email}</span>!
          </p>
        </div>
        <Button to="/items/create">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Laporkan Barang
        </Button>
      </div>

      {/* banner notif kalau ada klaim yang disetujui dan siap diambil di posko */}
      {readyPickupClaims.length > 0 && (
        <div className="mb-8 rounded-2xl border-2 border-emerald-500 bg-emerald-50/80 p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
                <PackageCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                  Klaim Disetujui • Siap Diambil di Kampus
                </span>
                <h2 className="mt-1 text-base sm:text-lg font-bold text-gray-900">
                  Ambil Barang di Posko Satpam UNSRI
                </h2>
                <p className="mt-1 text-sm text-emerald-900 leading-relaxed">
                  Klaim kamu untuk <strong>{readyPickupClaims[0].items?.title}</strong> telah disetujui. Silakan ambil fisik barang di <strong>Posko Satpam UNSRI (Indralaya / Bukit Besar)</strong> pada jam operasional (08:00 – 16:30 WIB).
                </p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold text-emerald-800">
                  <span>🪪 Bawa KPM / KTP Asli</span>
                  <span>🔖 ID Klaim: #{readyPickupClaims[0].id}</span>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
              <button
                type="button"
                onClick={() => dismissReadyPickup(readyPickupClaims[0].id)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-white text-emerald-700 transition-colors hover:bg-emerald-100"
                aria-label="Tandai pemberitahuan klaim sudah dibaca"
                title="Tandai sudah dibaca"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link
                to="/my-claims"
                onClick={() => dismissReadyPickup(readyPickupClaims[0].id)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-800 active:scale-[0.98]"
              >
                Buka Detail Klaim
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* banner notif kalau barang hilang milik user sudah diterima petugas posko */}
      {poskoUpdate && (
        <div className="mb-8 rounded-2xl border-2 border-blue-500 bg-blue-50/80 p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
                <PackageCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <span className="inline-flex rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-800">Barang ditemukan</span>
                <h2 className="mt-1 text-base font-bold text-gray-900 sm:text-lg">Barangmu sudah diterima di Posko Satpam</h2>
                <p className="mt-1 text-sm leading-relaxed text-blue-900">
                  <strong>{poskoUpdate.title}</strong> sudah dikonfirmasi petugas. Datang ke Posko Satpam UNSRI untuk proses pengambilan.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
              <button
                type="button"
                onClick={dismissPoskoUpdate}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-white text-blue-700 transition-colors hover:bg-blue-100"
                aria-label="Tandai pemberitahuan sudah dibaca"
                title="Tandai sudah dibaca"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link
                to={`/items/${poskoUpdate.id}`}
                onClick={dismissPoskoUpdate}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 active:scale-[0.98]"
              >
                Lihat Laporan
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* bagian 3 kartu angka statistik user */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardCard
          icon={Package}
          title="Barang Hilang"
          value={stats.lostItems}
          description="Laporan barang hilang kamu"
          color="bg-red-500"
        />
        <DashboardCard
          icon={Eye}
          title="Barang Temuan"
          value={stats.foundItems}
          description="Barang temuan yang kamu laporkan"
          color="bg-emerald-600"
        />
        <DashboardCard
          icon={ClipboardList}
          title="Klaim Pending"
          value={stats.pendingClaims}
          description="Klaim yang menunggu verifikasi"
          color="bg-amber-500"
        />
      </div>

      {/* Recent Activity */}
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        {/* Recent Items */}
        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-50 bg-gray-50 px-6 py-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-500" />
              <h2 className="text-base font-bold text-gray-900">Laporan Terbaru</h2>
            </div>
            <Link to="/items" className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors">
              Lihat Semua <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {recentItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <PackageSearch className="h-10 w-10 text-gray-200" />
              <p className="mt-3 text-sm text-gray-400">Belum ada laporan barang.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {recentItems.map((item) => (
                <Link
                  key={item.id}
                  to={`/items/${item.id}`}
                  className="flex items-center justify-between px-6 py-4 hover:bg-blue-50/30 transition-all duration-200"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{item.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {item.type === 'found' ? 'Ditemukan' : 'Hilang'} • {item.kategori} • {formatDate(item.created_at)}
                    </p>
                  </div>
                  <span className={`ml-3 flex-shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    item.status === 'open'
                      ? 'bg-green-50 text-green-600'
                      : item.status === 'claimed'
                        ? 'bg-yellow-50 text-yellow-600'
                        : 'bg-gray-50 text-gray-400'
                  }`}>
                    {item.status === 'open' ? 'Tersedia' : item.status === 'claimed' ? 'Diklaim' : 'Diserahkan'}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Claims */}
        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-50 bg-gray-50 px-6 py-4">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-blue-500" />
              <h2 className="text-base font-bold text-gray-900">Klaim Terbaru</h2>
            </div>
            <Link to="/my-claims" className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors">
              Lihat Semua <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {recentClaims.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ClipboardList className="h-10 w-10 text-gray-200" />
              <p className="mt-3 text-sm text-gray-400">Belum ada klaim yang diajukan.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {recentClaims.map((claim) => {
                const StatusIcon = STATUS_ICON[claim.status] ?? Clock
                const statusColor = STATUS_COLOR[claim.status] ?? 'text-gray-500'
                const statusLabel = STATUS_LABEL[claim.status] ?? claim.status

                return (
                  <Link
                    key={claim.id}
                    to="/my-claims"
                    className="flex items-center justify-between px-6 py-4 hover:bg-blue-50/30 transition-all duration-200"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {claim.items?.title ?? 'Barang tidak tersedia'}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{formatDate(claim.created_at)}</p>
                    </div>
                    <span className={`ml-3 flex-shrink-0 flex items-center gap-1 text-xs font-semibold ${statusColor}`}>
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
