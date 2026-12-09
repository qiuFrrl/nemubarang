import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import {
  Users,
  Package,
  ShieldAlert,
  CheckCircle2,
  PackageCheck,
  RefreshCw,
  ArrowRight,
  MessageSquare,
  Clock,
  ExternalLink,
  Inbox,
  FileBadge,
} from 'lucide-react'
import Button from '../components/ui/Button'

const AdminDashboardPage = () => {
  const [stats, setStats] = useState({
    totalItems: 0,
    returnedItems: 0,
    returnRate: 0,
    totalUsers: 0,
    pendingClaims: 0,
    readyPickup: 0,
    totalFeedback: 0,
  })
  const [pendingClaimsList, setPendingClaimsList] = useState([])
  const [recentFeedback, setRecentFeedback] = useState([])
  const [activeTab, setActiveTab] = useState('claims') // 'claims' | 'feedback'
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // ambil semua angka statistik, klaim yang perlu dicek, dan masukan terbaru untuk admin
  const fetchDashboardData = async () => {
    setLoading(true)
    setError(null)

    try {
      const [
        itemsCountRes,
        returnedItemsRes,
        usersRes,
        pendingClaimsCountRes,
        approvedClaimsRes,
        pendingListRes,
        feedbackCountRes,
        feedbackRecentRes,
      ] = await Promise.all([
        supabase.from('items').select('id', { count: 'exact', head: true }),
        supabase.from('items').select('id', { count: 'exact', head: true }).eq('status', 'returned'),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('claims').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('claims').select('id, items(id, status)').eq('status', 'approved'),
        supabase
          .from('claims')
          .select('id, created_at, message, items(id, title, kategori, type, image_url, status), profiles:claimant_id(full_name, email, phone, identity_photo_url)')
          .eq('status', 'pending')
          .order('created_at', { ascending: false })
          .limit(5),
        supabase.from('feedback').select('id', { count: 'exact', head: true }),
        supabase.from('feedback').select('id, name, message, created_at').order('created_at', { ascending: false }).limit(5),
      ])

      const totalItems = itemsCountRes.count ?? 0
      const returnedItems = returnedItemsRes.count ?? 0
      const returnRate = totalItems > 0 ? Math.round((returnedItems / totalItems) * 100) : 0

      // Ready for physical pickup: approved claims whose item status is not yet 'returned'
      const approvedClaims = approvedClaimsRes.data ?? []
      const readyPickup = approvedClaims.filter((c) => c.items && c.items.status !== 'returned').length

      setStats({
        totalItems,
        returnedItems,
        returnRate,
        totalUsers: usersRes.count ?? 0,
        pendingClaims: pendingClaimsCountRes.count ?? 0,
        readyPickup,
        totalFeedback: feedbackCountRes.count ?? 0,
      })

      setPendingClaimsList(pendingListRes.data ?? [])
      setRecentFeedback(feedbackRecentRes.data ?? [])
    } catch (err) {
      setError(err.message || 'Gagal memuat data dashboard admin.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
              UNSRI Posko
            </span>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Pusat monitoring dan verifikasi operasional Lost &amp; Found Kampus Universitas Sriwijaya.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={fetchDashboardData}
          disabled={loading}
          className="self-start sm:self-auto !text-xs !py-2 !px-3"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Perbarui Data
        </Button>
      </div>

      {/* Error state */}
      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-center animate-fade-in">
          <p className="text-sm font-semibold text-red-700">{error}</p>
          <Button variant="outline" className="mt-3 !text-xs" onClick={fetchDashboardData}>
            <RefreshCw className="h-3.5 w-3.5" />
            Coba Lagi
          </Button>
        </div>
      )}

      {/* 4 kartu metrik utama buat admin pantau kondisi website */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* kartu 1: jumlah klaim yang masih menunggu dicek admin */}
        <Link
          to="/admin/claims"
          className="group relative rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:border-amber-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm">
              <ShieldAlert className="h-6 w-6" />
            </div>
            {stats.pendingClaims > 0 ? (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 animate-pulse">
                Perlu Tindakan
              </span>
            ) : (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                Bersih
              </span>
            )}
          </div>
          <div className="mt-4">
            <p className="text-3xl font-extrabold text-gray-900 tabular-nums">
              {loading ? '—' : stats.pendingClaims}
            </p>
            <p className="text-sm font-bold text-gray-800 mt-1">Klaim Perlu Verifikasi</p>
            <p className="text-xs text-gray-500 mt-0.5">Menunggu konfirmasi admin</p>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-amber-700 group-hover:text-amber-800">
            <span>Buka Antrean Verifikasi</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>

        {/* kartu 2: klaim sudah disetujui tapi barang belum diserahkan di posko */}
        <Link
          to="/admin/claims"
          className="group relative rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:border-blue-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <PackageCheck className="h-6 w-6" />
            </div>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
              Posko UNSRI
            </span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-extrabold text-gray-900 tabular-nums">
              {loading ? '—' : stats.readyPickup}
            </p>
            <p className="text-sm font-bold text-gray-800 mt-1">Siap Diambil di Posko</p>
            <p className="text-xs text-gray-500 mt-0.5">Klaim disetujui, belum serah terima</p>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-blue-700 group-hover:text-blue-800">
            <span>Kelola Serah Terima</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>

        {/* kartu 3: persentase barang yang sudah berhasil kembali ke pemilik */}
        <Link
          to="/items"
          className="group relative rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:border-emerald-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              Efektivitas
            </span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-extrabold text-gray-900 tabular-nums">
              {loading ? '—' : `${stats.returnRate}%`}
            </p>
            <p className="text-sm font-bold text-gray-800 mt-1">Tingkat Pengembalian</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {stats.returnedItems} dari {stats.totalItems} barang kembali
            </p>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-emerald-700 group-hover:text-emerald-800">
            <span>Lihat Semua Barang</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>

        {/* kartu 4: total pengguna terdaftar di aplikasi */}
        <Link
          to="/admin/users"
          className="group relative rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:border-indigo-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Users className="h-6 w-6" />
            </div>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
              Civitas
            </span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-extrabold text-gray-900 tabular-nums">
              {loading ? '—' : stats.totalUsers}
            </p>
            <p className="text-sm font-bold text-gray-800 mt-1">Pengguna Terdaftar</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {stats.totalItems} total laporan barang
            </p>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-indigo-700 group-hover:text-indigo-800">
            <span>Manajemen Pengguna</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>
      </div>

      {/* bagian tab pindah antara antrean klaim dan masukan pengguna */}
      <div className="mt-10">
        {/* tombol tab antrean klaim vs masukan pengguna */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-3 flex-wrap gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('claims')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
                activeTab === 'claims'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <ShieldAlert className="h-4 w-4" />
              <span>Antrean Klaim Perlu Verifikasi</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                  activeTab === 'claims' ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'
                }`}
              >
                {stats.pendingClaims}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('feedback')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
                activeTab === 'feedback'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              <span>Masukan &amp; Saran Pengguna</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                  activeTab === 'feedback' ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'
                }`}
              >
                {stats.totalFeedback}
              </span>
            </button>
          </div>

          <Link
            to={activeTab === 'claims' ? '/admin/claims' : '/admin/feedback'}
            className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
          >
            <span>{activeTab === 'claims' ? 'Lihat Semua Klaim' : 'Lihat Semua Masukan'}</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>

        {/* Tab 1: Antrean Klaim Pending */}
        {activeTab === 'claims' && (
          <div className="mt-5 animate-fade-in">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-24 rounded-2xl bg-gray-100 animate-pulse" />
                ))}
              </div>
            ) : pendingClaimsList.length === 0 ? (
              <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-3">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="text-base font-bold text-gray-900">Semua Klaim Telah Diproses!</h3>
                <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
                  Tidak ada klaim mahasiswa yang tertunda verifikasinya saat ini.
                </p>
                <Button to="/admin/claims" variant="outline" className="mt-4 !text-xs">
                  Buka Riwayat Klaim
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingClaimsList.map((claim) => (
                  <div
                    key={claim.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md hover:border-blue-200 transition-all"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {claim.items?.image_url ? (
                        <img
                          src={claim.items.image_url}
                          alt={claim.items?.title}
                          loading="lazy"
                          decoding="async"
                          className="h-14 w-14 rounded-xl object-cover shrink-0 bg-gray-100"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-500 shrink-0">
                          <Package className="h-6 w-6" aria-hidden="true" />
                        </div>
                      )}

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-gray-900 truncate">
                            {claim.items?.title || 'Barang Hilang'}
                          </h4>
                          <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                            Menunggu Verifikasi
                          </span>
                          {claim.profiles?.identity_photo_url && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                              <FileBadge className="h-3 w-3" aria-hidden="true" />
                              KPM Terlampir
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-gray-600 mt-1">
                          Pengklaim:{' '}
                          <span className="font-semibold text-gray-800">
                            {claim.profiles?.full_name || 'Mahasiswa'}
                          </span>{' '}
                          ({claim.profiles?.email})
                        </p>

                        <p className="flex items-center gap-1 text-[11px] text-gray-500 mt-0.5">
                          <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                          Diajukan pada{' '}
                          {new Date(claim.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>

                    <Button
                      to={`/admin/claims?id=${claim.id}`}
                      variant="primary"
                      className="!px-4 !py-2.5 !text-xs !font-bold shrink-0 self-stretch sm:self-center"
                    >
                      Verifikasi Klaim
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Masukan & Saran Pengguna */}
        {activeTab === 'feedback' && (
          <div className="mt-5 animate-fade-in">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 rounded-2xl bg-gray-100 animate-pulse" />
                ))}
              </div>
            ) : recentFeedback.length === 0 ? (
              <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 mb-3">
                  <Inbox className="h-7 w-7" />
                </div>
                <h3 className="text-base font-bold text-gray-900">Belum Ada Masukan Baru</h3>
                <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
                  Saran dan masukan dari civitas akademika akan ditampilkan di panel ini.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentFeedback.map((fb) => (
                  <div
                    key={fb.id}
                    className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm hover:border-gray-300 transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 font-bold text-xs">
                        {(fb.name || 'P')[0].toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-gray-900 truncate">
                            {fb.name || 'Pengguna'}
                          </p>
                          <span className="text-[11px] text-gray-500 shrink-0">
                            {new Date(fb.created_at).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-gray-700 leading-relaxed">
                          {fb.message}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboardPage
