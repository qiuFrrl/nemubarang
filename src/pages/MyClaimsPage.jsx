import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  Trash2,
  RefreshCw,
  Eye,
  PackageSearch,
  AlertTriangle,
} from 'lucide-react'
import Button from '../components/ui/Button'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const STATUS_CONFIG = {
  pending: {
    text: 'Menunggu',
    icon: Clock,
    className: 'bg-yellow-100 text-yellow-700',
    iconColor: 'text-yellow-500',
  },
  approved: {
    text: 'Disetujui',
    icon: CheckCircle2,
    className: 'bg-green-100 text-green-700',
    iconColor: 'text-green-500',
  },
  rejected: {
    text: 'Ditolak',
    icon: XCircle,
    className: 'bg-red-100 text-red-700',
    iconColor: 'text-red-500',
  },
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const MyClaimsPage = () => {
  const { user } = useAuth()
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filterStatus, setFilterStatus] = useState('')
  const [cancellingId, setCancellingId] = useState(null)
  const [showCancelModal, setShowCancelModal] = useState(null)

  const fetchClaims = async () => {
    setLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('claims')
        .select('*, items(id, title, type, kategori, status, image_url)')
        .eq('claimant_id', user.id)
        .order('created_at', { ascending: false })

      if (filterStatus) {
        query = query.eq('status', filterStatus)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError

      setClaims(data ?? [])
    } catch (err) {
      setError(err.message || 'Gagal memuat data klaim.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) fetchClaims()
  }, [user, filterStatus])

  const handleCancelClaim = async (claimId) => {
    setCancellingId(claimId)

    try {
      const { error: deleteError } = await supabase
        .from('claims')
        .delete()
        .eq('id', claimId)

      if (deleteError) throw deleteError

      setClaims((prev) => prev.filter((c) => c.id !== claimId))
      setShowCancelModal(null)
    } catch (err) {
      setError(err.message || 'Gagal membatalkan klaim.')
    } finally {
      setCancellingId(null)
    }
  }

  const pendingCount = claims.filter((c) => c.status === 'pending').length
  const approvedCount = claims.filter((c) => c.status === 'approved').length
  const rejectedCount = claims.filter((c) => c.status === 'rejected').length

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Klaim Saya</h1>
        <p className="mt-2 text-gray-600">
          Pantau status klaim barang yang sudah kamu ajukan.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="mb-8 grid gap-4 grid-cols-3">
        <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-center">
          <Clock className="mx-auto h-6 w-6 text-yellow-500 mb-1" />
          <p className="text-2xl font-bold text-yellow-700">{pendingCount}</p>
          <p className="text-xs text-yellow-600">Menunggu</p>
        </div>
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-center">
          <CheckCircle2 className="mx-auto h-6 w-6 text-green-500 mb-1" />
          <p className="text-2xl font-bold text-green-700">{approvedCount}</p>
          <p className="text-xs text-green-600">Disetujui</p>
        </div>
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center">
          <XCircle className="mx-auto h-6 w-6 text-red-500 mb-1" />
          <p className="text-2xl font-bold text-red-700">{rejectedCount}</p>
          <p className="text-xs text-red-600">Ditolak</p>
        </div>
      </div>

      {/* Filter */}
      <div className="mb-6 flex items-center gap-3">
        <span className="text-sm font-medium text-gray-600">Filter:</span>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="">Semua Status</option>
          <option value="pending">Menunggu</option>
          <option value="approved">Disetujui</option>
          <option value="rejected">Ditolak</option>
        </select>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <LoadingSpinner />
          <p className="mt-4 text-sm text-gray-500">Memuat data klaim...</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 py-16">
          <p className="text-red-600 font-medium">{error}</p>
          <Button variant="outline" className="mt-4" onClick={fetchClaims}>
            <RefreshCw className="h-4 w-4" />
            Coba Lagi
          </Button>
        </div>
      ) : claims.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <ClipboardList className="h-16 w-16 text-gray-300" />
          <h3 className="mt-4 text-lg font-semibold text-gray-700">
            Belum ada klaim
          </h3>
          <p className="mt-2 max-w-md text-sm text-gray-500">
            {filterStatus
              ? 'Tidak ada klaim dengan status ini.'
              : 'Kamu belum mengajukan klaim untuk barang apa pun. Cari barang kamu di halaman Barang.'}
          </p>
          {!filterStatus && (
            <Link to="/items" className="mt-4">
              <Button variant="outline">
                <PackageSearch className="h-4 w-4" />
                Cari Barang
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            Menampilkan {claims.length} klaim
          </p>

          {claims.map((claim) => {
            const statusConf = STATUS_CONFIG[claim.status] ?? STATUS_CONFIG.pending
            const StatusIcon = statusConf.icon
            const item = claim.items

            return (
              <div
                key={claim.id}
                className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  {/* Item thumbnail */}
                  <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    {item?.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <PackageSearch className="h-8 w-8 text-gray-300" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-gray-900 line-clamp-1">
                          {item?.title ?? 'Barang tidak tersedia'}
                        </h3>
                        <p className="mt-0.5 text-xs text-gray-500">
                          Diajukan: {formatDate(claim.created_at)}
                        </p>
                      </div>

                      <span
                        className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${statusConf.className}`}
                      >
                        <StatusIcon className="h-3.5 w-3.5" />
                        {statusConf.text}
                      </span>
                    </div>

                    {/* Jawaban */}
                    <div className="mt-3 rounded-lg bg-gray-50 p-3">
                      <p className="text-xs font-medium text-gray-500 mb-1">Jawaban Verifikasi:</p>
                      <p className="text-sm text-gray-700 line-clamp-2">{claim.message}</p>
                    </div>

                    {/* Admin note */}
                    {claim.admin_note && (
                      <div className="mt-2 rounded-lg bg-blue-50 border border-blue-100 p-3">
                        <p className="text-xs font-medium text-blue-600 mb-1">Catatan Admin:</p>
                        <p className="text-sm text-blue-800">{claim.admin_note}</p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="mt-3 flex items-center gap-2">
                      {item && (
                        <Link to={`/items/${item.id}`}>
                          <Button variant="outline" className="text-xs px-3 py-1.5">
                            <Eye className="h-3.5 w-3.5" />
                            Lihat Barang
                          </Button>
                        </Link>
                      )}

                      {claim.status === 'pending' && (
                        <Button
                          variant="outline"
                          className="text-xs px-3 py-1.5 text-red-600 border-red-200 hover:bg-red-50"
                          onClick={() => setShowCancelModal(claim.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Batalkan
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center gap-3 text-red-600 mb-3">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-lg font-bold">Batalkan Klaim?</h3>
            </div>
            <p className="text-sm text-gray-600 mb-6">
              Apakah kamu yakin ingin membatalkan klaim ini? Kamu bisa mengajukan klaim baru nanti.
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowCancelModal(null)}
                disabled={cancellingId !== null}
              >
                Tidak
              </Button>
              <Button
                variant="danger"
                onClick={() => handleCancelClaim(showCancelModal)}
                disabled={cancellingId !== null}
              >
                {cancellingId ? 'Membatalkan...' : 'Ya, Batalkan'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyClaimsPage
