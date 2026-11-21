import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { itemSchema, KATEGORI_VALUES, TYPE_VALUES } from '../schemas/itemSchema'
import {
  ArrowLeft,
  Save,
  ImagePlus,
  X,
  Trash2,
  AlertTriangle,
  Pencil,
  ShieldCheck,
} from 'lucide-react'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const KATEGORI_LABELS = {
  elektronik: 'Elektronik',
  dokumen: 'Dokumen',
  tas: 'Tas',
  dompet: 'Dompet',
  pakaian: 'Pakaian',
  kunci: 'Kunci',
  lainnya: 'Lainnya',
}

const TYPE_LABELS = {
  found: 'Barang Ditemukan',
  lost: 'Barang Hilang',
}

const STATUS_OPTIONS = [
  { value: 'open', label: 'Tersedia (Open)' },
  { value: 'claimed', label: 'Diklaim (Claimed)' },
  { value: 'returned', label: 'Diserahkan (Returned)' },
]

const EditItemPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()

  const [initialLoading, setInitialLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [serverError, setServerError] = useState(null)
  const [currentStatus, setCurrentStatus] = useState('open')

  const [existingImageUrl, setExistingImageUrl] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      title: '',
      description: '',
      type: 'found',
      kategori: 'lainnya',
      location: '',
      event_date: '',
      verification_question: '',
      verification_answer: '',
      status: 'open',
    },
  })

  const selectedType = watch('type', 'found')

  useEffect(() => {
    const fetchItem = async () => {
      setInitialLoading(true)
      setLoadError(null)

      try {
        const { data, error } = await supabase
          .from('items')
          .select('*')
          .eq('id', id)
          .single()

        if (error) throw error
        if (!data) throw new Error('Data barang tidak ditemukan.')

        // Check if user is owner or admin
        if (data.finder_id !== user.id && !isAdmin) {
          throw new Error('Kamu tidak memiliki izin untuk mengedit barang ini.')
        }

        reset({
          title: data.title || '',
          description: data.description || '',
          type: data.type || 'found',
          kategori: data.kategori || 'lainnya',
          location: data.location || '',
          event_date: data.event_date || '',
          verification_question: data.verification_question || '',
          verification_answer: data.verification_answer || '',
          status: data.status || 'open',
        })
        setCurrentStatus(data.status || 'open')

        if (data.image_url) {
          setExistingImageUrl(data.image_url)
        }
      } catch (err) {
        setLoadError(err.message || 'Gagal memuat barang.')
      } finally {
        setInitialLoading(false)
      }
    }

    if (user) {
      fetchItem()
    }
  }, [id, user, isAdmin, reset])

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setServerError('Ukuran foto maksimal 5MB.')
      return
    }

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setServerError(null)
  }

  const removeSelectedImage = () => {
    setImageFile(null)
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setImagePreview(null)
  }

  const removeExistingImage = () => {
    setExistingImageUrl(null)
  }

  const uploadImage = async (file) => {
    const ext = file.name.split('.').pop()
    const fileName = `${user.id}/${Date.now()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('item-photos')
      .upload(fileName, file)

    if (uploadError) throw uploadError

    const { data: urlData } = supabase.storage
      .from('item-photos')
      .getPublicUrl(fileName)

    return urlData.publicUrl
  }

  const onSubmit = async (formData) => {
    setServerError(null)

    try {
      let finalImageUrl = existingImageUrl

      if (imageFile) {
        finalImageUrl = await uploadImage(imageFile)
      }

      const updateData = {
        title: formData.title,
        type: formData.type,
        kategori: formData.kategori,
        description: formData.description || null,
        location: formData.location || null,
        event_date: formData.event_date || null,
        verification_question: formData.verification_question || null,
        verification_answer: formData.verification_answer || null,
        image_url: finalImageUrl,
        status: isAdmin ? formData.status || 'open' : currentStatus,
      }

      const { error: updateError } = await supabase
        .from('items')
        .update(updateData)
        .eq('id', id)

      if (updateError) throw updateError

      navigate(`/items/${id}`)
    } catch (err) {
      setServerError(err.message || 'Gagal memperbarui laporan barang.')
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    setServerError(null)

    try {
      const { error: deleteError } = await supabase
        .from('items')
        .delete()
        .eq('id', id)

      if (deleteError) throw deleteError

      navigate('/items')
    } catch (err) {
      setServerError(err.message || 'Gagal menghapus laporan barang.')
      setShowDeleteModal(false)
    } finally {
      setDeleting(false)
    }
  }

  if (initialLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
        <div className="mb-6 flex items-center justify-between">
          <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-8 w-28 animate-pulse rounded-xl bg-slate-200" />
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="space-y-2">
            <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
            <div className="h-28 w-full animate-pulse rounded-xl bg-slate-100" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
            <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
          </div>
          <div className="h-11 w-full animate-pulse rounded-xl bg-slate-200" />
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center animate-fade-in">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 mb-4">
          <AlertTriangle className="h-7 w-7 text-red-500" />
        </div>
        <p className="text-red-600 font-medium mb-4">{loadError}</p>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 animate-fade-in">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors rounded-lg hover:bg-gray-50 px-3 py-1.5 -ml-3"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Detail
      </button>

      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-lg shadow-gray-100/50 sm:p-8">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-start gap-4">
            {/* Icon */}
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500 shadow-sm flex-shrink-0">
              <Pencil className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Ubah Laporan Barang</h1>
              <p className="text-sm text-gray-500 mt-1">Perbarui informasi laporan barang kamu.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-2 rounded-xl border border-red-200 transition-colors flex-shrink-0"
          >
            <Trash2 className="h-4 w-4" />
            <span className="hidden sm:inline">Hapus</span>
          </button>
        </div>

        {serverError && (
          <div className="mb-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Jenis */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Jenis Laporan</label>
            <div className="flex gap-3">
              {TYPE_VALUES.map((val) => (
                <label
                  key={val}
                  className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm shadow-sm cursor-pointer has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50 has-[:checked]:text-blue-700 transition-all duration-200"
                >
                  <input type="radio" value={val} {...register('type')} className="accent-blue-600" />
                  {TYPE_LABELS[val]}
                </label>
              ))}
            </div>
            {errors.type && <p className="text-xs text-red-600">{errors.type.message}</p>}
          </div>

          {isAdmin && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="status" className="text-sm font-medium text-gray-700">
                Status Barang
              </label>
              <select
                id="status"
                {...register('status')}
                className="rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-700 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-colors"
              >
                {STATUS_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Judul */}
          <Input
            label="Judul Barang"
            id="title"
            placeholder="contoh: Laptop ASUS hitam"
            register={register('title')}
            error={errors.title?.message}
          />

          {/* Kategori */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="kategori" className="text-sm font-medium text-gray-700">
              Kategori
            </label>
            <select
              id="kategori"
              {...register('kategori')}
              className="rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-700 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-colors"
            >
              {KATEGORI_VALUES.map((val) => (
                <option key={val} value={val}>
                  {KATEGORI_LABELS[val]}
                </option>
              ))}
            </select>
            {errors.kategori && <p className="text-xs text-red-600">{errors.kategori.message}</p>}
          </div>

          {/* Deskripsi */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="description" className="text-sm font-medium text-gray-700">
              Deskripsi <span className="text-gray-400 font-normal">(opsional)</span>
            </label>
            <textarea
              id="description"
              rows={4}
              placeholder="Jelaskan ciri-ciri barang secara detail..."
              {...register('description')}
              className={`rounded-xl border px-3 py-2.5 text-sm shadow-sm resize-none transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.description ? 'border-red-500 focus:ring-red-500' : 'border-gray-200'
              }`}
            />
            {errors.description && <p className="text-xs text-red-600">{errors.description.message}</p>}
          </div>

          {/* Lokasi */}
          <Input
            label="Lokasi"
            id="location"
            placeholder="contoh: Gedung F Lantai 2"
            register={register('location')}
            error={errors.location?.message}
          />

          {/* Tanggal Kejadian */}
          <Input
            label="Tanggal Kejadian"
            id="event_date"
            type="date"
            register={register('event_date')}
            error={errors.event_date?.message}
          />

          {/* Pertanyaan Verifikasi (Hanya jika Barang Ditemukan) */}
          {selectedType === 'found' ? (
            <div className="space-y-5 rounded-2xl border border-blue-100 bg-blue-50/30 p-4 sm:p-5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="verification_question" className="text-sm font-medium text-gray-700">
                  Pertanyaan Verifikasi <span className="text-gray-400 font-normal">(opsional)</span>
                </label>
                <p className="text-xs text-gray-500">
                  Pertanyaan untuk menguji pemilik barang yang sah.
                </p>
                <textarea
                  id="verification_question"
                  rows={2}
                  placeholder="Tulis pertanyaan verifikasi..."
                  {...register('verification_question')}
                  className={`rounded-xl border px-3 py-2.5 text-base sm:text-sm shadow-sm resize-none transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.verification_question ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 bg-white'
                  }`}
                />
                {errors.verification_question && (
                  <p className="text-xs text-red-600">{errors.verification_question.message}</p>
                )}
              </div>

              {/* Jawaban Benar (Kunci Jawaban) */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="verification_answer" className="text-sm font-medium text-gray-700">
                    Jawaban Benar (Kunci Jawaban) <span className="text-gray-400 font-normal">(opsional)</span>
                  </label>
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Hanya Admin
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  Kunci jawaban rahasia yang hanya dapat dilihat oleh Admin Posko untuk memvalidasi keaslian klaim.
                </p>
                <textarea
                  id="verification_answer"
                  rows={2}
                  placeholder="Tuliskan kunci jawaban yang sebenarnya..."
                  {...register('verification_answer')}
                  className={`rounded-xl border px-3 py-2.5 text-base sm:text-sm shadow-sm resize-none transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.verification_answer ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 bg-white'
                  }`}
                />
                {errors.verification_answer && (
                  <p className="text-xs text-red-600">{errors.verification_answer.message}</p>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 sm:p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-blue-900">
                <ShieldCheck className="h-5 w-5 text-blue-600 shrink-0" aria-hidden="true" />
                Laporan Kehilangan Terintegrasi Posko Satpam UNSRI
              </div>
              <p className="mt-1 text-xs text-blue-800 leading-relaxed">
                Laporan barang hilang ini terhubung dengan posko keamanan kampus UNSRI. Pastikan kontak dan lokasi kehilangan terakhir tercatat jelas.
              </p>
            </div>
          )}

          {/* Foto */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">
              Foto Barang <span className="text-gray-400 font-normal">(opsional, maks 5MB)</span>
            </label>

            {imagePreview ? (
              <div className="relative w-full overflow-hidden rounded-2xl border border-gray-100 shadow-sm">
                <img src={imagePreview} alt="Foto Baru" className="h-48 w-full object-cover" />
                <button
                  type="button"
                  onClick={removeSelectedImage}
                  className="absolute right-3 top-3 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-black/60 p-2 text-white hover:bg-black/80 transition-colors cursor-pointer"
                  aria-label="Hapus foto baru"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            ) : existingImageUrl ? (
              <div className="relative w-full overflow-hidden rounded-2xl border border-gray-100 shadow-sm">
                <img src={existingImageUrl} alt="Foto Saat Ini" className="h-48 w-full object-cover" />
                <button
                  type="button"
                  onClick={removeExistingImage}
                  className="absolute right-3 top-3 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-red-600 p-2 text-white hover:bg-red-700 transition-colors cursor-pointer"
                  aria-label="Hapus foto saat ini"
                  title="Hapus foto saat ini"
                >
                  <Trash2 className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-gray-200 py-10 transition-all duration-200 hover:border-blue-400 hover:bg-blue-50/30">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100">
                  <ImagePlus className="h-6 w-6 text-gray-400" />
                </div>
                <span className="text-sm text-gray-500">Klik untuk upload foto baru</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Submit */}
          <Button type="submit" disabled={isSubmitting} className="w-full">
            <Save className="h-4 w-4" />
            {isSubmitting ? 'Menyimpan Perubahan...' : 'Simpan Perubahan'}
          </Button>
        </form>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl animate-fade-in">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-red-600">Hapus Laporan?</h3>
            </div>
            <p className="text-sm text-gray-600 mb-6">
              Apakah kamu yakin ingin menghapus laporan barang ini? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
              >
                Batal
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default EditItemPage
