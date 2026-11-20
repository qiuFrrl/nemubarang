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
  UploadCloud,
  X,
  FileBadge,
  ShieldCheck,
  Share2,
  Check,
} from 'lucide-react'
import Button from '../components/ui/Button'
import { ItemDetailSkeleton } from '../components/ui/Skeleton'

const TYPE_BADGE = {
  found: { text: 'Barang Ditemukan', className: 'bg-blue-600 text-white shadow-sm' },
  lost: { text: 'Barang Hilang', className: 'bg-red-600 text-white shadow-sm' },
}

const STATUS_BADGE = {
  open: { text: 'Tersedia', className: 'bg-emerald-50 text-emerald-600 border border-emerald-200' },
  claimed: { text: 'Diklaim', className: 'bg-amber-50 text-amber-600 border border-amber-200' },
  returned: { text: 'Diserahkan', className: 'bg-gray-50 text-gray-500 border border-gray-200' },
}

const KATEGORI_BADGE_COLORS = {
  elektronik: 'bg-purple-50 text-purple-600',
  dokumen: 'bg-sky-50 text-sky-600',
  tas: 'bg-amber-50 text-amber-600',
  dompet: 'bg-emerald-50 text-emerald-600',
  pakaian: 'bg-pink-50 text-pink-600',
  kunci: 'bg-orange-50 text-orange-600',
  lainnya: 'bg-gray-50 text-gray-500',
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
  const [identityFile, setIdentityFile] = useState(null)
  const [identityPreview, setIdentityPreview] = useState(null)
  const [identityError, setIdentityError] = useState(null)
  const [copied, setCopied] = useState(false)

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback jika clipboard API tidak diizinkan
    }
  }

  const handleIdentityChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setIdentityError('Ukuran foto KPM/KTP maksimal 5MB.')
      return
    }

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/jpg'].includes(file.type)) {
      setIdentityError('Format file harus berupa gambar (JPG, PNG, atau WEBP).')
      return
    }

    setIdentityFile(file)
    setIdentityPreview(URL.createObjectURL(file))
    setIdentityError(null)
  }

  const removeIdentityPhoto = () => {
    setIdentityFile(null)
    if (identityPreview) URL.revokeObjectURL(identityPreview)
    setIdentityPreview(null)
  }

  const uploadIdentityPhoto = async (file) => {
    const ext = file.name.split('.').pop()
    const fileName = `identities/${user.id}/${Date.now()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('item-photos')
      .upload(fileName, file)

    if (uploadError) throw uploadError

    const { data: urlData } = supabase.storage
      .from('item-photos')
      .getPublicUrl(fileName)

    return urlData.publicUrl
  }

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
        .select('id, finder_id, title, description, type, kategori, location, event_date, image_url, verification_question, status, created_at')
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
    setIdentityError(null)

    if (!identityFile) {
      setIdentityError('Foto KPM atau KTP wajib diunggah untuk verifikasi identitas.')
      return
    }

    try {
      const identityPhotoUrl = await uploadIdentityPhoto(identityFile)

      const { error: insertError } = await supabase
        .from('claims')
        .insert({
          item_id: Number(id),
          claimant_id: user.id,
          message,
          identity_photo_url: identityPhotoUrl,
        })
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
      removeIdentityPhoto()
      reset()
    } catch (err) {
      setClaimError(err.message || 'Gagal mengirim klaim.')
    }
  }

  const handleDeliverToPost = async () => {
    setClaimError(null)

    try {
      const { error: insertError } = await supabase
        .from('claims')
        .insert({
          item_id: Number(id),
          claimant_id: user.id,
          message: 'Barang telah diantar ke Posko Satpam UNSRI dan menunggu konfirmasi petugas.',
        })

      if (insertError) throw insertError

      setClaimSubmitted(true)
      setAlreadyClaimed(true)
    } catch (err) {
      setClaimError(err.message || 'Gagal mengirim pemberitahuan ke posko.')
    }
  }

  // whether the user can submit a claim
  const isOwnItem = user && item?.finder_id === user.id
  const canClaim = user && item?.status === 'open' && !isOwnItem && !alreadyClaimed

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-8 w-32 animate-pulse rounded-xl bg-slate-200" />
        </div>
        <ItemDetailSkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center animate-fade-in">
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
      <div className="mx-auto max-w-2xl px-4 py-20 text-center animate-fade-in">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gray-100">
          <PackageSearch className="h-10 w-10 text-gray-400" />
        </div>
        <h2 className="mt-6 text-lg font-semibold text-gray-700">Barang tidak ditemukan</h2>
        <Button to="/items" variant="outline" className="mt-4">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Daftar
        </Button>
      </div>
    )
  }

  const typeBadge = TYPE_BADGE[item.type] ?? TYPE_BADGE.found
  const statusBadge = STATUS_BADGE[item.status] ?? STATUS_BADGE.open
  const kategoriBadgeColor = KATEGORI_BADGE_COLORS[item.kategori] ?? KATEGORI_BADGE_COLORS.lainnya

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
      {/* Top Header Actions */}
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors rounded-lg hover:bg-gray-50 px-3 py-1.5 -ml-3"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-700 shadow-xs hover:border-gray-300 hover:bg-gray-50 active:scale-95 transition-all"
          aria-label={copied ? 'Tautan berhasil disalin' : 'Salin tautan barang ini'}
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" />
              <span className="text-emerald-700">Tersalin ke Clipboard! ✓</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4 text-gray-500" />
              <span>Bagikan Tautan</span>
            </>
          )}
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* Left: Image + Meta */}
        <div className="lg:col-span-3 space-y-6">
          {/* Image */}
          <div className="group overflow-hidden rounded-2xl border border-gray-100 bg-gray-100 shadow-sm">
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.title}
                loading="lazy"
                decoding="async"
                className="h-72 w-full object-cover sm:h-96 transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-72 w-full items-center justify-center sm:h-96">
                <PackageSearch className="h-20 w-20 text-gray-300" />
              </div>
            )}
          </div>

          {/* Description */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
              Deskripsi
            </h2>
            <p className="mt-3 text-gray-700 leading-relaxed whitespace-pre-line">
              {item.description || 'Tidak ada deskripsi.'}
            </p>
          </div>

          {/* Campus Custody Seal for found items */}
          {item.type === 'found' && (
            <div className="flex items-start gap-3.5 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 shadow-xs">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-blue-900">Segel Penitipan Resmi Kampus UNSRI</h4>
                <p className="mt-0.5 text-xs text-blue-700 leading-relaxed">
                  Barang temuan ini dikoordinasikan di bawah pengawasan Posko Satpam UNSRI (Kampus Indralaya & Bukit Besar). Serah terima fisik dilakukan langsung di posko dengan menunjukkan verifikasi identitas resmi.
                </p>
              </div>
            </div>
          )}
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
            <h1 className="text-3xl font-bold text-gray-900">{item.title}</h1>
          </div>

          {/* Meta Info Card */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-50">
                <Tag className="h-4 w-4 text-purple-500" />
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${kategoriBadgeColor}`}>
                {item.kategori.charAt(0).toUpperCase() + item.kategori.slice(1)}
              </span>
            </div>

            {item.location && (
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50">
                  <MapPin className="h-4 w-4 text-blue-500" />
                </div>
                <span>{item.location}</span>
              </div>
            )}

            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50">
                <Calendar className="h-4 w-4 text-amber-500" />
              </div>
              <span>
                {item.event_date
                  ? `Tanggal kejadian: ${formatDate(item.event_date)}`
                  : `Dilaporkan: ${formatDate(item.created_at)}`}
              </span>
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-green-50">
                <User className="h-4 w-4 text-green-500" />
              </div>
              <span>Pelapor: {finderName || 'Anonim'}</span>
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50">
                <Clock className="h-4 w-4 text-indigo-500" />
              </div>
              <span>Dibuat: {formatDate(item.created_at)}</span>
            </div>
          </div>

          {/* Verification Question */}
          {item.verification_question && (
            <div className="rounded-2xl border border-blue-200 bg-blue-50/80 p-5 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-semibold text-blue-700 mb-2">
                <ShieldQuestion className="h-4 w-4" aria-hidden="true" />
                Pertanyaan Verifikasi
              </div>
              <p className="text-sm text-blue-800">{item.verification_question}</p>
            </div>
          )}

          {/* Claim Section */}
          {!user ? (
            <div className="rounded-2xl border border-gray-100 bg-gray-50/80 p-5 text-center shadow-sm">
              <p className="text-sm text-gray-600 mb-3">
                Masuk terlebih dahulu untuk mengajukan klaim barang ini.
              </p>
              <Button to="/login" state={{ from: `/items/${id}` }} className="w-full">
                Masuk untuk Klaim
              </Button>
            </div>
          ) : isOwnItem ? (
            <div className="rounded-2xl border border-gray-100 bg-gray-50/80 p-5 text-center space-y-3 shadow-sm">
              <p className="text-sm text-gray-500">
                Ini adalah barang yang kamu laporkan sendiri.
              </p>
              <Button to={`/items/${id}/edit`} variant="outline" className="w-full">
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Ubah Laporan
              </Button>
            </div>
          ) : isAdmin ? (
            <div className="rounded-2xl border border-blue-100 bg-blue-50/80 p-5 text-center space-y-3 shadow-sm">
              <p className="text-sm text-blue-700">
                Kamu melihat barang ini sebagai <strong>Admin</strong>.
              </p>
              <Button to={`/items/${id}/edit`} variant="outline" className="w-full">
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Kelola / Ubah Barang (Admin)
              </Button>
            </div>
          ) : item.status !== 'open' ? (
            <div className="rounded-2xl border border-amber-100 bg-amber-50/80 p-5 text-center shadow-sm">
              <p className="text-sm text-amber-700">
                Barang ini sudah {item.status === 'claimed' ? 'diklaim' : 'diserahkan'} dan tidak menerima klaim baru.
              </p>
            </div>
          ) : claimSubmitted ? (
            <div className="rounded-2xl border border-green-100 bg-green-50/80 p-5 text-center shadow-sm animate-fade-in">
              <CheckCircle2 className="mx-auto h-10 w-10 text-green-500 mb-2" />
              <p className="text-sm font-medium text-green-700">
                {item.type === 'lost' ? 'Pemberitahuan posko berhasil dikirim!' : 'Klaim berhasil dikirim!'}
              </p>
              <p className="mt-1 text-xs text-green-600">
                {item.type === 'lost'
                  ? 'Petugas akan mengonfirmasi barang di posko. Pemilik laporan akan menerima pemberitahuan setelah dikonfirmasi.'
                  : 'Admin akan memeriksa jawaban verifikasi kamu. Pantau statusnya di halaman Klaim Saya.'}
              </p>
            </div>
          ) : alreadyClaimed ? (
            <div className="rounded-2xl border border-amber-100 bg-amber-50/80 p-5 text-center shadow-sm">
              <p className="text-sm text-amber-700">
                {item.type === 'lost'
                  ? 'Kamu sudah memberi tahu posko tentang barang ini. Tunggu konfirmasi petugas.'
                  : 'Kamu sudah mengajukan klaim untuk barang ini. Tunggu keputusan admin.'}
              </p>
            </div>
          ) : item.type === 'lost' ? (
            <div className="rounded-2xl border border-blue-200 bg-blue-50/80 p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-blue-900">
                <CheckCircle2 className="h-4 w-4 text-blue-600" aria-hidden="true" />
                Kamu Menemukan Barang Ini?
              </div>
              <p className="text-xs text-blue-800 leading-relaxed">
                Antarkan barang ke Posko Satpam UNSRI. Setelah barang diterima petugas, pemilik laporan akan diberi tahu untuk datang ke posko.
              </p>
              {claimError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {claimError}
                </div>
              )}
              <Button onClick={handleDeliverToPost} className="w-full">
                Antarkan ke Posko
              </Button>
            </div>
          ) : (
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-gray-900 mb-1">
                Ajukan Klaim
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                {item.verification_question
                  ? 'Jawab pertanyaan verifikasi di atas untuk membuktikan kepemilikan.'
                  : 'Jelaskan mengapa kamu merasa ini adalah barangmu.'}
              </p>

              {claimError && (
                <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                  {claimError}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmitClaim)} className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="message" className="text-sm font-medium text-gray-700">
                    Jawaban Verifikasi <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    placeholder="Tuliskan jawaban atau bukti kepemilikan kamu..."
                    className={`rounded-xl border px-3 py-2.5 text-base sm:text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none ${
                      errors.message ? 'border-red-500 focus:ring-red-500' : 'border-gray-200'
                    }`}
                    {...register('message')}
                  />
                  {errors.message && (
                    <p className="text-xs text-red-600">{errors.message.message}</p>
                  )}
                </div>

                {/* Foto KPM / KTP */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                      <FileBadge className="h-4 w-4 text-blue-600" />
                      Foto KPM / KTP <span className="text-red-500">*</span>
                    </label>
                    <span className="text-[11px] font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3" />
                      Privasi Terjaga
                    </span>
                  </div>
                  <p className="text-xs text-gray-600">
                    Wajib unggah identitas resmi (KPM UNSRI atau KTP) untuk meminimalisir penipuan. Hanya admin yang dapat melihat foto ini.
                  </p>

                  {identityPreview ? (
                    <div className="relative mt-1 overflow-hidden rounded-xl border border-gray-200 bg-gray-50 p-2">
                      <img
                        src={identityPreview}
                        alt="Preview KPM/KTP"
                        className="h-36 w-full rounded-lg object-contain bg-white"
                      />
                      <button
                        type="button"
                        onClick={removeIdentityPhoto}
                        className="absolute top-2 right-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-red-600 text-white shadow-md hover:bg-red-700 active:scale-95 transition-all focus:ring-2 focus:ring-red-400 focus:outline-none"
                        aria-label="Hapus foto identitas"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="mt-1 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50/60 p-4 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50/20 transition-all">
                      <UploadCloud className="h-6 w-6 text-gray-400 mb-1" />
                      <span className="text-xs font-semibold text-gray-700">Pilih Foto KPM atau KTP</span>
                      <span className="text-xs text-gray-500 mt-0.5">JPG, PNG, atau WEBP (Maks. 5MB)</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/jpg"
                        onChange={handleIdentityChange}
                        className="hidden"
                      />
                    </label>
                  )}

                  {identityError && (
                    <p className="text-xs text-red-600">{identityError}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full"
                >
                  <Send className="h-4 w-4" />
                  {isSubmitting ? 'Mengirim & Mengunggah Identitas...' : 'Kirim Klaim'}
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
