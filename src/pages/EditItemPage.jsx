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

  const [existingImageUrl, setExistingImageUrl] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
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
      status: 'open',
    },
  })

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
          status: data.status || 'open',
        })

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
        image_url: finalImageUrl,
        status: formData.status || 'open',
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
      <div className="flex flex-col items-center justify-center py-32">
        <LoadingSpinner />
        <p className="mt-4 text-sm text-gray-500">Memuat data barang...</p>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-red-500 mb-4" />
        <p className="text-red-600 font-medium mb-4">{loadError}</p>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Detail
      </button>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Ubah Laporan Barang</h1>
            <p className="text-sm text-gray-500 mt-1">Perbarui informasi laporan barang kamu.</p>
          </div>
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-2 rounded-lg transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            <span className="hidden sm:inline">Hapus</span>
          </button>
        </div>

        {serverError && (
          <div className="mb-6 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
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
                  className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm cursor-pointer has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50 has-[:checked]:text-blue-700 transition-colors"
                >
                  <input type="radio" value={val} {...register('type')} className="accent-blue-600" />
                  {TYPE_LABELS[val]}
                </label>
              ))}
            </div>
            {errors.type && <p className="text-xs text-red-600">{errors.type.message}</p>}
          </div>

          {/* Status */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="status" className="text-sm font-medium text-gray-700">
              Status Barang
            </label>
            <select
              id="status"
              {...register('status')}
              className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {STATUS_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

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
              className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
              className={`rounded-lg border px-3 py-2.5 text-sm resize-none transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.description ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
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

          {/* Pertanyaan Verifikasi */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="verification_question" className="text-sm font-medium text-gray-700">
              Pertanyaan Verifikasi <span className="text-gray-400 font-normal">(opsional)</span>
            </label>
            <p className="text-xs text-gray-400">
              Pertanyaan untuk menguji pemilik barang yang sah.
            </p>
            <textarea
              id="verification_question"
              rows={2}
              placeholder="Tulis pertanyaan verifikasi..."
              {...register('verification_question')}
              className={`rounded-lg border px-3 py-2.5 text-sm resize-none transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.verification_question ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
              }`}
            />
            {errors.verification_question && (
              <p className="text-xs text-red-600">{errors.verification_question.message}</p>
            )}
          </div>

          {/* Foto */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">
              Foto Barang <span className="text-gray-400 font-normal">(opsional, maks 5MB)</span>
            </label>

            {imagePreview ? (
              <div className="relative w-full overflow-hidden rounded-lg border border-gray-200">
                <img src={imagePreview} alt="Foto Baru" className="h-48 w-full object-cover" />
                <button
                  type="button"
                  onClick={removeSelectedImage}
                  className="absolute right-2 top-2 rounded-full bg-black/50 p-1 text-white hover:bg-black/70 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : existingImageUrl ? (
              <div className="relative w-full overflow-hidden rounded-lg border border-gray-200">
                <img src={existingImageUrl} alt="Foto Saat Ini" className="h-48 w-full object-cover" />
                <button
                  type="button"
                  onClick={removeExistingImage}
                  className="absolute right-2 top-2 rounded-full bg-red-600 p-1 text-white hover:bg-red-700 transition-colors"
                  title="Hapus foto saat ini"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 py-8 transition-colors hover:border-blue-400 hover:bg-blue-50/30">
                <ImagePlus className="h-8 w-8 text-gray-400" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center gap-3 text-red-600 mb-3">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-lg font-bold">Hapus Laporan?</h3>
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
