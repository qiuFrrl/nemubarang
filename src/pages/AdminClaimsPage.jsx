import { useEffect, useState, useMemo } from 'react'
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
  ShieldAlert,
  KeyRound,
  HelpCircle,
  MessageSquareQuote,
  FileBadge,
  X,
  Search,
  Check,
  AlertTriangle,
  Phone,
  Mail,
  User,
  PackageCheck,
  ExternalLink,
} from 'lucide-react'
import Button from '../components/ui/Button'
import { ClaimsListSkeleton } from '../components/ui/Skeleton'

const STATUS_CONFIG = {
  pending: {
    text: 'Menunggu',
    icon: Clock,
    className: 'bg-amber-50 text-amber-700 border border-amber-200',
  },
  approved: {
    text: 'Disetujui',
    icon: CheckCircle2,
    className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  },
  rejected: {
    text: 'Ditolak',
    icon: XCircle,
    className: 'bg-red-50 text-red-700 border border-red-200',
  },
}

const REJECTION_PRESETS = [
  'Jawaban verifikasi tidak cocok dengan kunci pelapor.',
  'Foto KPM / KTP buram, tidak terbaca, atau tidak valid.',
  'Barang telah diserahkan kepada pemilik sah lainnya.',
  'Informasi pengklaim tidak dapat diverifikasi secara fisik.',
]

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
  const [counts, setCounts] = useState({ all: 0, pending: 0, approved: 0, rejected: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filterStatus, setFilterStatus] = useState('pending')
  const [searchQuery, setSearchQuery] = useState('')
  const [processingId, setProcessingId] = useState(null)
  const [successToast, setSuccessToast] = useState(null)

  // Confirmation modal state: { type: 'approve' | 'reject' | 'handover', claim }
  const [confirmModal, setConfirmModal] = useState(null)
  const [confirmNote, setConfirmNote] = useState('')
  const [modalError, setModalError] = useState(null)

  // Split-inspection modal state: claim object
  const [inspectClaim, setInspectClaim] = useState(null)

  // Keyboard Escape listener for modals
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setConfirmModal(null)
        setInspectClaim(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Auto-dismiss toast
  useEffect(() => {
    if (!successToast) return
    const timer = setTimeout(() => setSuccessToast(null), 4000)
    return () => clearTimeout(timer)
  }, [successToast])

  // ambil semua data klaim beserta detail barang dan profil pengklaim (termasuk foto KPM/KTP)
  const fetchClaims = async () => {
    setLoading(true)
    setError(null)

    try {
      const { data, error: fetchError } = await supabase
        .from('claims')
        .select(
          '*, items(id, title, type, kategori, status, image_url, verification_question, verification_answer, finder_id), profiles:claimant_id(id, full_name, email, phone, identity_photo_url)'
        )
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError

      const allData = data ?? []
      setClaims(allData)

      // Calculate counts
      const countsMap = { all: allData.length, pending: 0, approved: 0, rejected: 0 }
      allData.forEach((c) => {
        if (countsMap[c.status] !== undefined) {
          countsMap[c.status] += 1
        }
      })
      setCounts(countsMap)
    } catch (err) {
      setError(err.message || 'Gagal memuat data klaim.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchClaims()
  }, [])

  // Filtered claims based on tab and search query
  const filteredClaims = useMemo(() => {
    return claims.filter((claim) => {
      const matchStatus = !filterStatus || claim.status === filterStatus
      if (!matchStatus) return false

      if (!searchQuery.trim()) return true
      const q = searchQuery.toLowerCase()
      const claimantName = claim.profiles?.full_name?.toLowerCase() || ''
      const claimantEmail = claim.profiles?.email?.toLowerCase() || ''
      const itemTitle = claim.items?.title?.toLowerCase() || ''
      return (
        claimantName.includes(q) ||
        claimantEmail.includes(q) ||
        itemTitle.includes(q) ||
        String(claim.id).includes(q)
      )
    })
  }, [claims, filterStatus, searchQuery])

  // Open confirmation modal
  const openConfirmModal = (type, claim) => {
    setConfirmModal({ type, claim })
    setModalError(null)
    if (type === 'approve') {
      setConfirmNote(
        claim.items?.type === 'lost'
          ? 'Barang telah diterima di Posko Satpam UNSRI. Pemilik laporan telah diberi tahu untuk datang ke posko.'
          : 'Klaim disetujui. Silakan ambil barang di Posko Satpam Kampus UNSRI dengan menunjukkan KPM asli.'
      )
    } else if (type === 'reject') {
      setConfirmNote('')
    } else {
      setConfirmNote('')
    }
  }

  // proses persetujuan atau penolakan klaim; kalau disetujui status barang ikut jadi claimed
  const handleExecuteDecision = async () => {
    if (!confirmModal) return
    const { type, claim } = confirmModal
    const claimId = claim.id

    if (type === 'reject') {
      const trimmed = confirmNote.trim()
      if (!trimmed || trimmed.length < 5) {
        setModalError('Alasan penolakan wajib diisi (minimal 5 karakter) untuk kejelasan mahasiswa.')
        return
      }
    }

    setProcessingId(claimId)
    setModalError(null)

    try {
      const decisionStatus = type === 'approve' ? 'approved' : 'rejected'
      const note = confirmNote.trim() || null

      const { error: updateError } = await supabase
        .from('claims')
        .update({
          status: decisionStatus,
          admin_note: note,
        })
        .eq('id', claimId)

      if (updateError) throw updateError

      if (type === 'approve' && claim.items?.id) {
        const { error: itemUpdateError } = await supabase
          .from('items')
          .update({ status: 'claimed' })
          .eq('id', claim.items.id)

        if (itemUpdateError) {
          const { error: rollbackError } = await supabase
            .from('claims')
            .update({ status: 'pending', admin_note: null })
            .eq('id', claimId)

          if (rollbackError) {
            throw new Error('Status barang gagal diperbarui dan status klaim tidak berhasil dikembalikan. Perbarui data untuk memeriksa status terbaru.')
          }

          throw new Error(`Klaim belum disetujui karena status barang gagal diperbarui: ${itemUpdateError.message}`)
        }
      }

      // Update state locally
      setClaims((prev) =>
        prev.map((c) =>
          c.id === claimId
            ? {
                ...c,
                status: decisionStatus,
                admin_note: note,
                items:
                  type === 'approve' && c.items
                    ? { ...c.items, status: 'claimed' }
                    : c.items,
              }
            : c
        )
      )

      // Recalculate counts
      setCounts((prev) => ({
        ...prev,
        pending: Math.max(0, prev.pending - 1),
        [decisionStatus]: prev[decisionStatus] + 1,
      }))

      setSuccessToast(
        type === 'approve'
          ? claim.items?.type === 'lost'
            ? `Barang "${claim.items.title}" telah dikonfirmasi di posko.`
            : `Klaim #${claimId} berhasil disetujui.`
          : `Klaim #${claimId} telah ditolak.`
      )

      setConfirmModal(null)
      if (inspectClaim?.id === claimId) {
        setInspectClaim(null)
      }
    } catch (err) {
      setModalError(err.message || 'Gagal memproses klaim.')
    } finally {
      setProcessingId(null)
    }
  }

  // tandai barang sudah diambil secara fisik oleh pemilik di posko (status jadi returned)
  const handleExecuteHandover = async (claim) => {
    const itemId = claim.items?.id
    if (!itemId) return

    setProcessingId(claim.id)
    try {
      const { error: updateItemError } = await supabase
        .from('items')
        .update({ status: 'returned' })
        .eq('id', itemId)

      if (updateItemError) throw updateItemError

      // Update locally
      setClaims((prev) =>
        prev.map((c) =>
          c.items?.id === itemId
            ? { ...c, items: { ...c.items, status: 'returned' } }
            : c
        )
      )

      setSuccessToast(`Serah terima barang "${claim.items.title}" berhasil dicatat sebagai selesai!`)
      setConfirmModal(null)
    } catch (err) {
      setError(err.message || 'Gagal memperbarui status serah terima.')
    } finally {
      setProcessingId(null)
    }
  }

  const FILTER_OPTIONS = [
    { key: 'pending', label: 'Menunggu', count: counts.pending },
    { key: 'approved', label: 'Disetujui', count: counts.approved },
    { key: 'rejected', label: 'Ditolak', count: counts.rejected },
    { key: '', label: 'Semua', count: counts.all },
  ]

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white shadow-xl animate-fade-in">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Back Link */}
      <Link
        to="/admin"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors rounded-lg hover:bg-gray-50 px-3 py-1.5 -ml-3"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Admin Dashboard
      </Link>

      {/* Page Header */}
      <div className="mb-8 flex items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 shadow-sm flex-shrink-0">
          <ShieldAlert className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Verifikasi Klaim dan Posko</h1>
          <p className="mt-1 text-sm text-gray-500 max-w-2xl">
            Proses klaim kepemilikan dan konfirmasi barang hilang yang sudah diterima di Posko Satpam UNSRI.
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {FILTER_OPTIONS.map(({ key, label, count }) => {
            const isActive = filterStatus === key
            return (
              <button
                key={key}
                onClick={() => setFilterStatus(key)}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                }`}
              >
                <span>{label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[11px] font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari mahasiswa, NIM, barang..."
            className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Content Area */}
      {loading ? (
        <ClaimsListSkeleton count={4} />
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-red-700 font-semibold">{error}</p>
          <Button variant="outline" className="mt-4" onClick={fetchClaims}>
            <RefreshCw className="h-4 w-4" />
            Coba Lagi
          </Button>
        </div>
      ) : filteredClaims.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border border-gray-100 bg-white p-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 mb-4">
            <PackageSearch className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-base font-bold text-gray-900">Tidak ada klaim ditemukan</h3>
          <p className="mt-1 text-sm text-gray-500 max-w-sm">
            {searchQuery
              ? `Tidak ada hasil pencarian untuk "${searchQuery}".`
              : filterStatus === 'pending'
              ? 'Semua klaim masuk telah diverifikasi.'
              : 'Belum ada data untuk status ini.'}
          </p>
          {searchQuery && (
            <Button
              variant="outline"
              className="mt-4 text-xs"
              onClick={() => setSearchQuery('')}
            >
              Reset Pencarian
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <p className="text-xs font-medium text-gray-500">
            Menampilkan {filteredClaims.length} klaim
          </p>

          {filteredClaims.map((claim) => {
            const statusConf = STATUS_CONFIG[claim.status] ?? STATUS_CONFIG.pending
            const StatusIcon = statusConf.icon
            const item = claim.items
            const claimant = claim.profiles
            const isItemReturned = item?.status === 'returned'
            const isLostReport = item?.type === 'lost'

            return (
              <div
                key={claim.id}
                className="rounded-2xl border border-gray-200/80 bg-white shadow-sm overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Claim Card Header */}
                <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/70 px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${statusConf.className}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      {statusConf.text}
                    </span>

                    {/* Item status badge if already handed over */}
                    {isItemReturned && (
                      <span className="flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        <PackageCheck className="h-3.5 w-3.5" />
                        Diserahkan di Posko
                      </span>
                    )}

                    <span className="text-xs text-gray-500 hidden sm:inline">
                      Klaim #{claim.id} • {formatDate(claim.created_at)}
                    </span>
                  </div>

                  {item && (
                    <Link
                      to={`/items/${item.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5 text-gray-500" />
                      Lihat Barang
                      <ExternalLink className="h-3 w-3 text-gray-400" />
                    </Link>
                  )}
                </div>

                <div className="p-5">
                  <div className="grid gap-6 lg:grid-cols-2">
                    {/* Left Column: Item details & Claimant Verification */}
                    <div className="space-y-4">
                      {/* Item Snippet */}
                      <div className="flex gap-3 items-center rounded-xl border border-gray-100 bg-gray-50/40 p-3">
                        <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-gray-200">
                          {item?.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.title}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <PackageSearch className="h-6 w-6 text-gray-400" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-gray-900 truncate">
                            {item?.title ?? 'Barang tidak tersedia'}
                          </h3>
                          <p className="text-xs text-gray-500 mt-0.5">
                            Kategori: <span className="capitalize">{item?.kategori ?? '-'}</span> •{' '}
                            {item?.type === 'found' ? 'Barang Temuan' : 'Barang Hilang'}
                          </p>
                        </div>
                      </div>

                      {/* Claimant Profile Info (Detector fix: uniform clean border) */}
                      <div className="rounded-xl border border-gray-200 bg-gray-50/60 p-3.5">
                        <p className="text-xs font-bold text-gray-700 mb-2 flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-blue-600" />
                          Identitas Akun Pengklaim:
                        </p>
                        <div className="space-y-1 text-xs">
                          <p className="text-sm font-semibold text-gray-900">
                            {claimant?.full_name || 'Tidak diketahui'}
                          </p>
                          <p className="text-gray-600 flex items-center gap-1.5">
                            <Mail className="h-3 w-3 text-gray-400" />
                            {claimant?.email || '-'}
                          </p>
                          {claimant?.phone && (
                            <p className="text-gray-600 flex items-center gap-1.5">
                              <Phone className="h-3 w-3 text-gray-400" />
                              <a
                                href={`https://wa.me/${claimant.phone.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-blue-600 hover:underline font-medium"
                              >
                                {claimant.phone} (WhatsApp)
                              </a>
                            </p>
                          )}
                        </div>
                      </div>

                      {/* KPM / KTP Identity Photo Card */}
                      <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-3.5">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                            <FileBadge className="h-4 w-4 text-blue-600" />
                            Bukti Identitas (KPM / KTP):
                          </p>
                          <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-md">
                            Hanya Admin
                          </span>
                        </div>

                        {claimant?.identity_photo_url ? (
                          <div className="group relative mt-1 overflow-hidden rounded-xl border border-gray-200 bg-white">
                            <img
                              src={claimant.identity_photo_url}
                              alt="Foto KPM / KTP"
                              loading="lazy"
                              decoding="async"
                              className="h-36 w-full object-contain cursor-pointer transition-transform duration-300 group-hover:scale-105"
                              onClick={() => setInspectClaim(claim)}
                            />
                            <button
                              type="button"
                              onClick={() => setInspectClaim(claim)}
                              className="absolute bottom-2 right-2 flex items-center gap-1.5 rounded-lg bg-gray-900/80 px-2.5 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-sm hover:bg-gray-900 transition-colors"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Buka Split Verifikasi
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400 italic py-2">
                            Pengklaim belum mengunggah foto KPM/KTP di profilnya.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right Column: Comparative Q&A */}
                    <div className="space-y-3 flex flex-col justify-between">
                      <div className="space-y-3">
                        {/* Verification Question */}
                        {item?.verification_question ? (
                          <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-3.5">
                            <p className="text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                              <HelpCircle className="h-3.5 w-3.5 text-blue-600" />
                              Pertanyaan Verifikasi:
                            </p>
                            <p className="text-sm text-gray-900 font-medium">
                              {item.verification_question}
                            </p>
                          </div>
                        ) : (
                          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs text-gray-500 italic">
                            Barang ini tidak memiliki pertanyaan verifikasi khusus.
                          </div>
                        )}

                        {/* Side-by-side Comparative Answers */}
                        <div className="grid gap-3 sm:grid-cols-2">
                          {/* Secret Answer from Reporter */}
                          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 flex flex-col">
                            <div className="flex items-center justify-between mb-1.5">
                              <p className="text-xs font-bold text-emerald-800 flex items-center gap-1">
                                <KeyRound className="h-3.5 w-3.5 text-emerald-600" />
                                Kunci Pelapor
                              </p>
                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                                Rahasia
                              </span>
                            </div>
                            <p className="text-xs font-medium text-emerald-950 flex-1 leading-relaxed">
                              {item?.verification_answer || (
                                <span className="text-gray-400 italic">Tidak ada kunci jawaban</span>
                              )}
                            </p>
                          </div>

                          {/* Claimant Submitted Answer */}
                          <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3 flex flex-col">
                            <div className="flex items-center justify-between mb-1.5">
                              <p className="text-xs font-bold text-blue-800 flex items-center gap-1">
                                <MessageSquareQuote className="h-3.5 w-3.5 text-blue-600" />
                                Jawaban Pengklaim
                              </p>
                            </div>
                            <p className="text-xs font-medium text-blue-950 flex-1 leading-relaxed">
                              {claim.message || '-'}
                            </p>
                          </div>
                        </div>

                        {/* Existing Admin Note (if any) */}
                        {claim.admin_note && (
                          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
                            <p className="text-xs font-bold text-gray-600 mb-1">Catatan Admin:</p>
                            <p className="text-xs text-gray-700 leading-relaxed">
                              {claim.admin_note}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Action Card for PENDING status */}
                      {claim.status === 'pending' && (
                        <div className="mt-4 pt-3 border-t border-gray-100 flex gap-3">
                          <Button
                            onClick={() => openConfirmModal('approve', claim)}
                            disabled={processingId !== null}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm !py-2.5 !text-sm"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            {isLostReport ? 'Konfirmasi Diterima di Posko' : 'Setujui Klaim'}
                          </Button>
                          <Button
                            variant="danger"
                            onClick={() => openConfirmModal('reject', claim)}
                            disabled={processingId !== null}
                            className="flex-1 !py-2.5 !text-sm"
                          >
                            <XCircle className="h-4 w-4" />
                            Tolak Klaim
                          </Button>
                        </div>
                      )}

                      {/* Physical Handover Action for APPROVED status */}
                      {claim.status === 'approved' && !isItemReturned && (
                        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between rounded-xl bg-amber-50/80 border border-amber-200 p-3">
                          <div>
                            <p className="text-xs font-bold text-amber-900">
                              Menunggu Pengambilan di Posko
                            </p>
                            <p className="text-[11px] text-amber-700">
                              Barang belum dicatat serah terima fisik.
                            </p>
                          </div>
                          <Button
                            onClick={() => openConfirmModal('handover', claim)}
                            disabled={processingId !== null}
                            className="bg-amber-600 hover:bg-amber-700 text-white !py-1.5 !px-3 !text-xs shrink-0"
                          >
                            <PackageCheck className="h-3.5 w-3.5" />
                            Tandai Sudah Diserahkan
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          MODAL 1: EXPLICIT CONFIRMATION GUARDRAIL (Approve / Reject / Handover)
          ══════════════════════════════════════════════════════════ */}
      {/* modal konfirmasi persetujuan, penolakan, atau serah terima barang */}
      {confirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setConfirmModal(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                {confirmModal.type === 'approve' ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : confirmModal.type === 'reject' ? (
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                ) : (
                  <PackageCheck className="h-5 w-5 text-amber-600" />
                )}
                <h3 className="text-base font-bold text-gray-900">
                  {confirmModal.type === 'approve'
                    ? confirmModal.claim.items?.type === 'lost'
                      ? 'Konfirmasi Barang Diterima di Posko'
                      : 'Konfirmasi Persetujuan Klaim'
                    : confirmModal.type === 'reject'
                    ? 'Konfirmasi Penolakan Klaim'
                    : 'Konfirmasi Serah Terima Fisik'}
                </h3>
              </div>
              <button
                onClick={() => setConfirmModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {/* Target Claim Summary */}
              <div className="rounded-xl bg-gray-50 p-3 text-xs border border-gray-100 space-y-1">
                <p className="text-gray-500">
                  Pengklaim:{' '}
                  <span className="font-semibold text-gray-900">
                    {confirmModal.claim.profiles?.full_name || 'Tidak diketahui'}
                  </span>{' '}
                  ({confirmModal.claim.profiles?.email})
                </p>
                <p className="text-gray-500">
                  Barang:{' '}
                  <span className="font-semibold text-gray-900">
                    {confirmModal.claim.items?.title}
                  </span>
                </p>
              </div>

              {confirmModal.type === 'handover' ? (
                <div className="py-2 text-sm text-gray-600 leading-relaxed">
                  Pastikan mahasiswa telah hadir langsung di posko kampus UNSRI, menunjukkan KPM/KTP asli, dan telah menerima barang fisiknya.
                </div>
              ) : (
                <>
                  {/* Preset chips for rejection */}
                  {confirmModal.type === 'reject' && (
                    <div>
                      <p className="text-xs font-semibold text-gray-700 mb-1.5">
                        Pilih Alasan Cepat:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {REJECTION_PRESETS.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setConfirmNote(preset)}
                            className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors text-left"
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Notes input */}
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      {confirmModal.type === 'reject' ? (
                        <span>
                          Alasan Penolakan <span className="text-red-500">*wajib</span>
                        </span>
                      ) : (
                        <span>Catatan untuk Mahasiswa (opsional):</span>
                      )}
                    </label>
                    <textarea
                      rows={3}
                      value={confirmNote}
                      onChange={(e) => {
                        setConfirmNote(e.target.value)
                        setModalError(null)
                      }}
                      placeholder={
                        confirmModal.type === 'reject'
                          ? 'Tulis alasan spesifik mengapa klaim ditolak...'
                          : 'Tulis petunjuk pengambilan barang di posko...'
                      }
                      className="w-full rounded-xl border border-gray-200 p-2.5 text-xs focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </>
              )}

              {modalError && (
                <p className="text-xs text-red-600 font-medium bg-red-50 p-2 rounded-lg border border-red-200">
                  {modalError}
                </p>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2.5 border-t border-gray-100 pt-4">
              <Button
                variant="outline"
                className="!text-xs !py-2 !px-4"
                onClick={() => setConfirmModal(null)}
                disabled={processingId !== null}
              >
                Batal
              </Button>

              {confirmModal.type === 'handover' ? (
                <Button
                  className="bg-amber-600 hover:bg-amber-700 text-white !text-xs !py-2 !px-4"
                  onClick={() => handleExecuteHandover(confirmModal.claim)}
                  disabled={processingId !== null}
                >
                  <PackageCheck className="h-4 w-4" />
                  {processingId ? 'Memproses...' : 'Ya, Barang Sudah Diserahkan'}
                </Button>
              ) : confirmModal.type === 'approve' ? (
                <Button
                  className="bg-emerald-600 hover:bg-emerald-700 text-white !text-xs !py-2 !px-4"
                  onClick={handleExecuteDecision}
                  disabled={processingId !== null}
                >
                  <Check className="h-4 w-4" />
                  {processingId
                    ? 'Memproses...'
                    : confirmModal.claim.items?.type === 'lost'
                      ? 'Ya, Konfirmasi Barang'
                      : 'Ya, Setujui Klaim'}
                </Button>
              ) : (
                <Button
                  variant="danger"
                  className="!text-xs !py-2 !px-4"
                  onClick={handleExecuteDecision}
                  disabled={processingId !== null}
                >
                  <X className="h-4 w-4" />
                  {processingId ? 'Memproses...' : 'Ya, Tolak Klaim'}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* modal split-view untuk bandingkan foto KPM/KTP dengan data klaim */}
      {inspectClaim && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setInspectClaim(null)}
        >
          <div
            className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl overflow-hidden animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Split Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <FileBadge className="h-5 w-5 text-blue-600" />
                <h3 className="text-sm font-bold text-gray-900">
                  Panel Verifikasi Identitas &amp; Dokumen KPM / KTP
                </h3>
              </div>
              <button
                onClick={() => setInspectClaim(null)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Split Content Body */}
            <div className="grid gap-0 md:grid-cols-12 max-h-[80vh] overflow-y-auto">
              {/* Left Side: Photo viewer (7 cols) */}
              <div className="md:col-span-7 bg-gray-950 flex flex-col items-center justify-center p-4 min-h-[320px]">
                {inspectClaim.profiles?.identity_photo_url ? (
                  <img
                    src={inspectClaim.profiles.identity_photo_url}
                    alt="Foto KPM / KTP"
                    loading="lazy"
                    decoding="async"
                    className="max-h-[65vh] w-auto object-contain rounded-lg shadow-lg"
                  />
                ) : (
                  <p className="text-gray-400 text-sm">Tidak ada foto identitas terlampir.</p>
                )}
                <p className="mt-3 text-[11px] text-gray-400 text-center">
                  Periksa kesesuaian Nama, NIM, dan Foto wajah pada kartu identitas di atas.
                </p>
              </div>

              {/* Right Side: Profile & Q&A Context (5 cols) */}
              <div className="md:col-span-5 p-5 space-y-4 bg-white flex flex-col justify-between">
                <div className="space-y-4">
                  {/* Claimant Profile Info */}
                  <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                      Profil Akun Pengklaim
                    </p>
                    <p className="text-base font-bold text-gray-900">
                      {inspectClaim.profiles?.full_name || 'Tidak diketahui'}
                    </p>
                    <p className="text-xs text-gray-600 mt-0.5">{inspectClaim.profiles?.email}</p>
                    {inspectClaim.profiles?.phone && (
                      <p className="text-xs text-blue-600 font-medium mt-1">
                        HP: {inspectClaim.profiles.phone}
                      </p>
                    )}
                  </div>

                  {/* Item details */}
                  <div className="text-xs space-y-1 border-b border-gray-100 pb-3">
                    <p className="text-gray-500">
                      Barang yang Diklaim:{' '}
                      <span className="font-semibold text-gray-900">
                        {inspectClaim.items?.title}
                      </span>
                    </p>
                    <p className="text-gray-500">
                      Kategori:{' '}
                      <span className="capitalize">{inspectClaim.items?.kategori}</span>
                    </p>
                  </div>

                  {/* Q&A Comparison */}
                  <div className="space-y-2 text-xs">
                    {inspectClaim.items?.verification_question && (
                      <div>
                        <p className="font-semibold text-gray-700">Pertanyaan:</p>
                        <p className="text-gray-900 bg-gray-50 p-2 rounded-lg border border-gray-200 mt-0.5">
                          {inspectClaim.items.verification_question}
                        </p>
                      </div>
                    )}

                    <div>
                      <p className="font-semibold text-emerald-700">Kunci Jawaban Pelapor:</p>
                      <p className="text-emerald-950 bg-emerald-50 p-2 rounded-lg border border-emerald-200 mt-0.5">
                        {inspectClaim.items?.verification_answer || 'Tidak ada'}
                      </p>
                    </div>

                    <div>
                      <p className="font-semibold text-blue-700">Jawaban Pengklaim:</p>
                      <p className="text-blue-950 bg-blue-50 p-2 rounded-lg border border-blue-200 mt-0.5">
                        {inspectClaim.message}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick actions inside split modal if pending */}
                {inspectClaim.status === 'pending' && (
                  <div className="pt-4 border-t border-gray-100 flex gap-2">
                    <Button
                      onClick={() => openConfirmModal('approve', inspectClaim)}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white !text-xs !py-2"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Setujui
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => openConfirmModal('reject', inspectClaim)}
                      className="flex-1 !text-xs !py-2"
                    >
                      <X className="h-3.5 w-3.5" />
                      Tolak
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminClaimsPage
