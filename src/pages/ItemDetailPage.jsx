import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { claimSchema } from '../schemas/claimSchema'
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Tag,
  PackageSearch,
  ShieldQuestion,
  Send,
  CheckCircle2,
  RefreshCw,
  User,
  Clock,
  Pencil,
} from 'lucide-react'
import Button from '../components/ui/Button'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const TYPE_BADGE = {
  found: { text: 'Barang Ditemukan', className: 'bg-blue-100 text-blue-700' },
  lost: { text: 'Barang Hilang', className: 'bg-red-100 text-red-700' },
}

const STATUS_BADGE = {
  open: { text: 'Tersedia', className: 'bg-green-100 text-green-700' },
  claimed: { text: 'Diklaim', className: 'bg-yellow-100 text-yellow-700' },
  returned: { text: 'Diserahkan', className: 'bg-gray-100 text-gray-500' },
}

const KATEGORI_BADGE_COLORS = {
  elektronik: 'bg-purple-100 text-purple-700',
  dokumen: 'bg-sky-100 text-sky-700',
  tas: 'bg-amber-100 text-amber-700',
  dompet: 'bg-emerald-100 text-emerald-700',
  pakaian: 'bg-pink-100 text-pink-700',
  kunci: 'bg-orange-100 text-orange-700',
  lainnya: 'bg-gray-100 text-gray-600',
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const ItemDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()

  const [item, setItem] = useState(null)
  const [finderName, setFinderName] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // claim state
  const [claimSubmitted, setClaimSubmitted] = useState(false)
  const [claimError, setClaimError] = useState(null)
  const [alreadyClaimed, setAlreadyClaimed] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(claimSchema),
    defaultValues: { message: '' },
  })

  const fetchItem = async () => {
    setLoading(true)
    setError(null)

    try {
      const { data, error: fetchError } = await supabase
        .from('items')
        .select('*')
        .eq('id', id)
        .single()

      if (fetchError) throw fetchError
      if (!data) throw new Error('Barang tidak ditemukan.')

      setItem(data)

      // fetch finder profile name
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', data.finder_id)
        .single()

      if (profile) setFinderName(profile.full_name)

      // check if current user already has a pending claim on this item
      if (user) {
        const { data: existingClaim } = await supabase
          .from('claims')
          .select('id')
          .eq('item_id', id)
          .eq('claimant_id', user.id)
          .eq('status', 'pending')
          .maybeSingle()

        if (existingClaim) setAlreadyClaimed(true)
      }
    } catch (err) {
      setError(err.message || 'Gagal memuat detail barang.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchItem()
  }, [id, user])

  const onSubmitClaim = async ({ message }) => {
    setClaimError(null)

    try {
      const { error: insertError } = await supabase
        .from('claims')
        .insert({ item_id: Number(id), claimant_id: user.id, message })
        .select()
        .single()

      if (insertError) {
        // duplicate claim check from RLS
        if (insertError.message?.includes('row-level security')) {
          throw new Error('Kamu tidak bisa mengajukan klaim untuk barang ini.')
        }
        throw insertError
      }

      setClaimSubmitted(true)
      setAlreadyClaimed(true)
      reset()
    } catch (err) {
      setClaimError(err.message || 'Gagal mengirim klaim.')
    }
  }

  // whether the user can submit a claim
  const isOwnItem = user && item?.finder_id === user.id
  const canClaim = user && item?.status === 'open' && !isOwnItem && !alreadyClaimed

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <LoadingSpinner />
        <p className="mt-4 text-sm text-gray-500">Memuat detail barang...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-red-600 font-medium">{error}</p>
        <Button variant="outline" className="mt-4" onClick={fetchItem}>
          <RefreshCw className="h-4 w-4" />
          Coba Lagi
        </Button>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <PackageSearch className="mx-auto h-16 w-16 text-gray-300" />
        <h2 className="mt-4 text-lg font-semibold text-gray-700">Barang tidak ditemukan</h2>
        <Link to="/items">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Daftar
          </Button>
        </Link>
      </div>
    )
  }

  const typeBadge = TYPE_BADGE[item.type] ?? TYPE_BADGE.found
  const statusBadge = STATUS_BADGE[item.status] ?? STATUS_BADGE.open
  const kategoriBadgeColor = KATEGORI_BADGE_COLORS[item.kategori] ?? KATEGORI_BADGE_COLORS.lainnya

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </button>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* Left: Image + Meta */}
        <div className="lg:col-span-3">
          {/* Image */}
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.title}
                className="h-72 w-full object-cover sm:h-96"
              />
            ) : (
              <div className="flex h-72 w-full items-center justify-center sm:h-96">
                <PackageSearch className="h-20 w-20 text-gray-300" />
              </div>
            )}
          </div>

          {/* Description */}
          <div className="mt-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
              Deskripsi
            </h2>
            <p className="mt-2 text-gray-700 leading-relaxed whitespace-pre-line">
              {item.description || 'Tidak ada deskripsi.'}
            </p>
          </div>
        </div>

        {/* Right: Info + Claim */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title & Badges */}
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${typeBadge.className}`}>
                {typeBadge.text}
              </span>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusBadge.className}`}>
                {statusBadge.text}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{item.title}</h1>
          </div>

          {/* Meta Info Card */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Tag className="h-4 w-4 text-gray-400" />
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${kategoriBadgeColor}`}>
                {item.kategori.charAt(0).toUpperCase() + item.kategori.slice(1)}
              </span>
            </div>

            {item.location && (
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span>{item.location}</span>
              </div>
            )}

            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span>
                {item.event_date
                  ? `Tanggal kejadian: ${formatDate(item.event_date)}`
                  : `Dilaporkan: ${formatDate(item.created_at)}`}
              </span>
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-600">
              <User className="h-4 w-4 text-gray-400" />
              <span>Pelapor: {finderName || 'Anonim'}</span>
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Clock className="h-4 w-4 text-gray-400" />
              <span>Dibuat: {formatDate(item.created_at)}</span>
            </div>
          </div>

          {/* Verification Question */}
          {item.verification_question && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-blue-700 mb-2">
                <ShieldQuestion className="h-4 w-4" />
                Pertanyaan Verifikasi
              </div>
              <p className="text-sm text-blue-800">{item.verification_question}</p>
            </div>
          )}

          {/* Claim Section */}
          {!user ? (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 text-center">
              <p className="text-sm text-gray-600 mb-3">
                Masuk terlebih dahulu untuk mengajukan klaim barang ini.
              </p>
              <Link to="/login" state={{ from: `/items/${id}` }}>
                <Button className="w-full">Masuk untuk Klaim</Button>
              </Link>
            </div>
          ) : isOwnItem ? (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 text-center space-y-3">
              <p className="text-sm text-gray-500">
                Ini adalah barang yang kamu laporkan sendiri.
              </p>
              <Link to={`/items/${id}/edit`}>
                <Button variant="outline" className="w-full">
                  <Pencil className="h-4 w-4" />
                  Ubah Laporan
                </Button>
              </Link>
            </div>
          ) : isAdmin ? (
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-5 text-center space-y-3">
              <p className="text-sm text-blue-700">
                Kamu melihat barang ini sebagai <strong>Admin</strong>.
              </p>
              <Link to={`/items/${id}/edit`}>
                <Button variant="outline" className="w-full">
                  <Pencil className="h-4 w-4" />
                  Kelola / Ubah Barang (Admin)
                </Button>
              </Link>
            </div>
          ) : item.status !== 'open' ? (
            <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5 text-center">
              <p className="text-sm text-yellow-700">
                Barang ini sudah {item.status === 'claimed' ? 'diklaim' : 'diserahkan'} dan tidak menerima klaim baru.
              </p>
            </div>
          ) : claimSubmitted ? (
            <div className="rounded-xl border border-green-200 bg-green-50 p-5 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-green-500 mb-2" />
              <p className="text-sm font-medium text-green-700">Klaim berhasil dikirim!</p>
              <p className="mt-1 text-xs text-green-600">
                Admin akan memeriksa jawaban verifikasi kamu. Pantau statusnya di halaman Klaim Saya.
              </p>
            </div>
          ) : alreadyClaimed ? (
            <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5 text-center">
              <p className="text-sm text-yellow-700">
                Kamu sudah mengajukan klaim untuk barang ini. Tunggu keputusan admin.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h3 className="text-base font-semibold text-gray-900 mb-1">
                Ajukan Klaim
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                {item.verification_question
                  ? 'Jawab pertanyaan verifikasi di atas untuk membuktikan kepemilikan.'
                  : 'Jelaskan mengapa kamu merasa ini adalah barangmu.'}
              </p>

              {claimError && (
                <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                  {claimError}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmitClaim)} className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="message" className="text-sm font-medium text-gray-700">
                    Jawaban Verifikasi
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    placeholder="Tuliskan jawaban atau bukti kepemilikan kamu..."
                    className={`rounded-lg border px-3 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none ${
                      errors.message ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                    }`}
                    {...register('message')}
                  />
                  {errors.message && (
                    <p className="text-xs text-red-600">{errors.message.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full"
                >
                  <Send className="h-4 w-4" />
                  {isSubmitting ? 'Mengirim...' : 'Kirim Klaim'}
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ItemDetailPage
