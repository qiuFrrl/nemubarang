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
  FileBadge,
} from 'lucide-react'
import Button from '../components/ui/Button'
import { ClaimsListSkeleton } from '../components/ui/Skeleton'

const STATUS_CONFIG = {
  pending: {
    text: 'Menunggu',
    icon: Clock,
    className: 'bg-amber-50 text-amber-600 border border-amber-200',
    iconColor: 'text-amber-500',
  },
  approved: {
    text: 'Disetujui',
    icon: CheckCircle2,
    className: 'bg-emerald-50 text-emerald-600 border border-emerald-200',
    iconColor: 'text-emerald-500',
  },
  rejected: {
    text: 'Ditolak',
    icon: XCircle,
    className: 'bg-red-50 text-red-600 border border-red-200',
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
      const { data, error: fetchError } = await supabase
        .from('claims')
        .select('*, items(id, title, type, kategori, status, image_url)')
        .eq('claimant_id', user.id)
        .order('created_at', { ascending: false })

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
  }, [user])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && showCancelModal !== null) {
        setShowCancelModal(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showCancelModal])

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

  const filteredClaims = filterStatus
    ? claims.filter((c) => c.status === filterStatus)
    : claims

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8 flex items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 shadow-sm flex-shrink-0">
          <ClipboardList className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Klaim Saya</h1>
          <p className="mt-1 text-gray-500">
            Pantau status klaim barang yang sudah kamu ajukan.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="mb-8 grid gap-3 sm:gap-4 grid-cols-3">
        <button
          type="button"
          onClick={() => setFilterStatus(filterStatus === 'pending' ? '' : 'pending')}
          className={`rounded-2xl border p-3 sm:p-5 text-center shadow-xs transition-all duration-200 active:scale-95 ${
            filterStatus === 'pending'
              ? 'border-amber-400 bg-amber-50/80 ring-2 ring-amber-400/40'
              : 'border-amber-100 bg-white hover:border-amber-300'
          }`}
          aria-pressed={filterStatus === 'pending'}
          aria-label="Filter status menunggu"
        >
          <div className="mx-auto flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-amber-500 shadow-sm mb-2">
            <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-amber-800">{pendingCount}</p>
          <p className="text-xs text-amber-800 font-semibold mt-0.5">Menunggu</p>
        </button>

        <button
          type="button"
          onClick={() => setFilterStatus(filterStatus === 'approved' ? '' : 'approved')}
          className={`rounded-2xl border p-3 sm:p-5 text-center shadow-xs transition-all duration-200 active:scale-95 ${
            filterStatus === 'approved'
              ? 'border-emerald-400 bg-emerald-50/80 ring-2 ring-emerald-400/40'
              : 'border-emerald-100 bg-white hover:border-emerald-300'
          }`}
          aria-pressed={filterStatus === 'approved'}
          aria-label="Filter status disetujui"
        >
          <div className="mx-auto flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-emerald-500 shadow-sm mb-2">
            <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-emerald-700">{approvedCount}</p>
          <p className="text-xs text-emerald-800 font-semibold mt-0.5">Disetujui</p>
        </button>

        <button
          type="button"
          onClick={() => setFilterStatus(filterStatus === 'rejected' ? '' : 'rejected')}
          className={`rounded-2xl border p-3 sm:p-5 text-center shadow-xs transition-all duration-200 active:scale-95 ${
            filterStatus === 'rejected'
              ? 'border-red-400 bg-red-50/80 ring-2 ring-red-400/40'
              : 'border-red-100 bg-white hover:border-red-300'
          }`}
          aria-pressed={filterStatus === 'rejected'}
          aria-label="Filter status ditolak"
        >
          <div className="mx-auto flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-red-500 shadow-sm mb-2">
            <XCircle className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-red-700">{rejectedCount}</p>
          <p className="text-xs text-red-800 font-semibold mt-0.5">Ditolak</p>
        </button>
      </div>

      {/* Filter */}
      <div className="mb-6 flex items-center gap-3">
        <span className="text-sm font-medium text-gray-500">Filter:</span>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-700 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-colors"
        >
          <option value="">Semua Status</option>
          <option value="pending">Menunggu</option>
          <option value="approved">Disetujui</option>
          <option value="rejected">Ditolak</option>
        </select>
      </div>

      {/* Content */}
      {loading ? (
        <ClaimsListSkeleton count={3} />
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 py-16">
          <p className="text-red-600 font-medium">{error}</p>
          <Button variant="outline" className="mt-4" onClick={fetchClaims}>
            <RefreshCw className="h-4 w-4" />
            Coba Lagi
          </Button>
        </div>
      ) : filteredClaims.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gray-100">
            <ClipboardList className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="mt-6 text-lg font-semibold text-gray-700">
            Belum ada klaim
          </h3>
          <p className="mt-2 max-w-md text-sm text-gray-500">
            {filterStatus
              ? 'Tidak ada klaim dengan status ini.'
              : 'Kamu belum mengajukan klaim untuk barang apa pun. Cari barang kamu di halaman Barang.'}
          </p>
          {filterStatus ? (
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => setFilterStatus('')}
            >
              Lihat Semua Status
            </Button>
          ) : (
            <Button to="/items" variant="outline" className="mt-4">
              <PackageSearch className="h-4 w-4" aria-hidden="true" />
              Cari Barang
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            Menampilkan {filteredClaims.length} klaim
          </p>

          {filteredClaims.map((claim) => {
            const statusConf = STATUS_CONFIG[claim.status] ?? STATUS_CONFIG.pending
            const StatusIcon = statusConf.icon
            const item = claim.items

            return (
              <div
                key={claim.id}
                className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm hover:shadow-lg hover:shadow-blue-500/5 hover:-translate-y-0.5 transition-all duration-300 sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  {/* Item thumbnail */}
                  <div className="group h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
                    {item?.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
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
                    <div className="mt-3 rounded-xl bg-gray-50/80 p-3">
                      <p className="text-xs font-medium text-gray-500 mb-1">Jawaban Verifikasi:</p>
                      <p className="text-sm text-gray-700 line-clamp-2">{claim.message}</p>
                    </div>

                    {/* Identitas KPM/KTP Terlampir */}
                    {claim.identity_photo_url && (
                      <div className="mt-2 flex items-center gap-2 text-xs text-gray-600 bg-blue-50/50 px-3 py-2 rounded-xl border border-blue-100">
                        <FileBadge className="h-4 w-4 text-blue-600 shrink-0" />
                        <span>Foto Identitas (KPM / KTP) terlampir</span>
                        <a
                          href={claim.identity_photo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-auto text-blue-600 hover:text-blue-700 font-semibold underline"
                        >
                          Lihat Foto
                        </a>
                      </div>
                    )}

                    {/* Admin note */}
                    {claim.admin_note && (
                      <div className="mt-2 rounded-xl bg-blue-50 border border-blue-100 p-3">
                        <p className="text-xs font-medium text-blue-600 mb-1">Catatan Admin:</p>
                        <p className="text-sm text-blue-800">{claim.admin_note}</p>
                      </div>
                    )}

                    {/* Tiket Pengambilan Fisik jika Disetujui */}
                    {claim.status === 'approved' && (
                      <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            Tiket Serah Terima Fisik Posko Satpam
                          </span>
                          <span className="font-mono text-xs font-bold bg-white text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                            #{String(claim?.id ?? '').padStart(4, '0')}
                          </span>
                        </div>
                        <p className="text-xs text-emerald-800 leading-relaxed">
                          Klaim kamu telah <strong>disetujui</strong>. Silakan ambil barang fisik di <strong>Posko Satpam UNSRI</strong> (Gerbang Utama Indralaya / Kampus Bukit Palembang) dengan menunjukkan kartu identitas asli (KPM / KTP) dan kode klaim di atas.
                        </p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="mt-3 flex items-center gap-2">
                      {item && (
                        <Button to={`/items/${item.id}`} variant="outline" className="text-xs px-3 py-1.5">
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          Lihat Barang
                        </Button>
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
      {showCancelModal !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setShowCancelModal(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl animate-fade-in"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-cancel-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <h3 id="modal-cancel-title" className="text-lg font-bold text-red-600">Batalkan Klaim?</h3>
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
