import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  XCircle,
  PackageSearch,
  RefreshCw,
  Eye,
  Send,
  ShieldAlert,
} from 'lucide-react'
import Button from '../components/ui/Button'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const STATUS_CONFIG = {
  pending: {
    text: 'Menunggu',
    icon: Clock,
    className: 'bg-yellow-100 text-yellow-700',
  },
  approved: {
    text: 'Disetujui',
    icon: CheckCircle2,
    className: 'bg-green-100 text-green-700',
  },
  rejected: {
    text: 'Ditolak',
    icon: XCircle,
    className: 'bg-red-100 text-red-700',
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

const AdminClaimsPage = () => {
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filterStatus, setFilterStatus] = useState('pending')
  const [processingId, setProcessingId] = useState(null)
  const [adminNotes, setAdminNotes] = useState({})

  const fetchClaims = async () => {
    setLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('claims')
        .select('*, items(id, title, type, kategori, status, image_url, verification_question, finder_id), profiles:claimant_id(id, full_name, email, phone)')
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
    fetchClaims()
  }, [filterStatus])

  const handleDecision = async (claimId, decision) => {
    setProcessingId(claimId)

    try {
      const note = adminNotes[claimId]?.trim() || null

      // Update claim status
      const { error: updateError } = await supabase
        .from('claims')
        .update({
          status: decision,
          admin_note: note,
        })
        .eq('id', claimId)

      if (updateError) throw updateError

      // If approved, also update the item status to 'claimed'
      if (decision === 'approved') {
        const claim = claims.find((c) => c.id === claimId)
        if (claim?.items?.id) {
          await supabase
            .from('items')
            .update({ status: 'claimed' })
            .eq('id', claim.items.id)
        }
      }

      // Remove from list (or refresh)
      setClaims((prev) => prev.filter((c) => c.id !== claimId))
      setAdminNotes((prev) => {
        const copy = { ...prev }
        delete copy[claimId]
        return copy
      })
    } catch (err) {
      setError(err.message || 'Gagal memproses klaim.')
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <Link
        to="/admin"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Admin Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Verifikasi Klaim</h1>
        <p className="mt-2 text-gray-600">
          Periksa jawaban verifikasi dan setujui atau tolak klaim yang masuk.
        </p>
      </div>

      {/* Filter */}
      <div className="mb-6 flex items-center gap-3">
        <span className="text-sm font-medium text-gray-600">Status:</span>
        {['pending', 'approved', 'rejected', ''].map((status) => {
          const label = status === '' ? 'Semua' : STATUS_CONFIG[status]?.text ?? status
          const isActive = filterStatus === status
          return (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <LoadingSpinner />
          <p className="mt-4 text-sm text-gray-500">Memuat klaim...</p>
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
          <ShieldAlert className="h-16 w-16 text-gray-300" />
          <h3 className="mt-4 text-lg font-semibold text-gray-700">
            Tidak ada klaim
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            {filterStatus === 'pending'
              ? 'Tidak ada klaim yang menunggu verifikasi saat ini.'
              : 'Tidak ada klaim dengan status ini.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <p className="text-sm text-gray-500">
            {claims.length} klaim ditemukan
          </p>

          {claims.map((claim) => {
            const statusConf = STATUS_CONFIG[claim.status] ?? STATUS_CONFIG.pending
            const StatusIcon = statusConf.icon
            const item = claim.items
            const claimant = claim.profiles

            return (
              <div
                key={claim.id}
                className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden"
              >
                {/* Claim Header */}
                <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${statusConf.className}`}>
                      <StatusIcon className="h-3.5 w-3.5" />
                      {statusConf.text}
                    </span>
                    <span className="text-xs text-gray-500">
                      Klaim #{claim.id} • {formatDate(claim.created_at)}
                    </span>
                  </div>
                  {item && (
                    <Link to={`/items/${item.id}`}>
                      <Button variant="outline" className="text-xs px-2.5 py-1">
                        <Eye className="h-3.5 w-3.5" />
                        Lihat Barang
                      </Button>
                    </Link>
                  )}
                </div>

                <div className="p-5">
                  <div className="grid gap-5 lg:grid-cols-2">
                    {/* Left: Item + Claimant info */}
                    <div className="space-y-4">
                      {/* Item info */}
                      <div className="flex gap-3">
                        <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                          {item?.image_url ? (
                            <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <PackageSearch className="h-6 w-6 text-gray-300" />
                            </div>
                          )}
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-gray-900">
                            {item?.title ?? 'Barang tidak tersedia'}
                          </h3>
                          <p className="text-xs text-gray-500">
                            Kategori: {item?.kategori ?? '-'} • Jenis: {item?.type === 'found' ? 'Ditemukan' : 'Hilang'}
                          </p>
                        </div>
                      </div>

                      {/* Claimant info */}
                      <div className="rounded-lg bg-gray-50 p-3">
                        <p className="text-xs font-medium text-gray-500 mb-1">Pengklaim:</p>
                        <p className="text-sm font-semibold text-gray-900">{claimant?.full_name || 'Tidak diketahui'}</p>
                        <p className="text-xs text-gray-500">{claimant?.email || '-'}</p>
                        {claimant?.phone && (
                          <p className="text-xs text-gray-500">HP: {claimant.phone}</p>
                        )}
                      </div>
                    </div>

                    {/* Right: Verification Q&A */}
                    <div className="space-y-3">
                      {/* Verification Question */}
                      {item?.verification_question && (
                        <div className="rounded-lg bg-blue-50 border border-blue-100 p-3">
                          <p className="text-xs font-medium text-blue-600 mb-1">Pertanyaan Verifikasi:</p>
                          <p className="text-sm text-blue-800">{item.verification_question}</p>
                        </div>
                      )}

                      {/* Claimant Answer */}
                      <div className="rounded-lg bg-yellow-50 border border-yellow-100 p-3">
                        <p className="text-xs font-medium text-yellow-600 mb-1">Jawaban Pengklaim:</p>
                        <p className="text-sm text-yellow-800">{claim.message}</p>
                      </div>

                      {/* Existing admin note (for non-pending) */}
                      {claim.status !== 'pending' && claim.admin_note && (
                        <div className="rounded-lg bg-gray-50 border border-gray-200 p-3">
                          <p className="text-xs font-medium text-gray-500 mb-1">Catatan Admin:</p>
                          <p className="text-sm text-gray-700">{claim.admin_note}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Section (only for pending) */}
                  {claim.status === 'pending' && (
                    <div className="mt-5 border-t border-gray-100 pt-5">
                      {/* Admin note input */}
                      <div className="mb-4">
                        <label className="text-sm font-medium text-gray-700 mb-1 block">
                          Catatan Admin <span className="text-gray-400 font-normal">(opsional)</span>
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Tulis catatan untuk pengklaim..."
                          value={adminNotes[claim.id] ?? ''}
                          onChange={(e) =>
                            setAdminNotes((prev) => ({ ...prev, [claim.id]: e.target.value }))
                          }
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm resize-none focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>

                      {/* Decision buttons */}
                      <div className="flex gap-3">
                        <Button
                          onClick={() => handleDecision(claim.id, 'approved')}
                          disabled={processingId !== null}
                          className="flex-1 bg-green-600 hover:bg-green-700 focus:ring-green-500"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          {processingId === claim.id ? 'Memproses...' : 'Setujui'}
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => handleDecision(claim.id, 'rejected')}
                          disabled={processingId !== null}
                          className="flex-1"
                        >
                          <XCircle className="h-4 w-4" />
                          {processingId === claim.id ? 'Memproses...' : 'Tolak'}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default AdminClaimsPage
