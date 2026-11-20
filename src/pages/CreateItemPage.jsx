import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { itemSchema, KATEGORI_VALUES, TYPE_VALUES } from '../schemas/itemSchema'
import {
  ArrowLeft,
  Upload,
  ImagePlus,
  X,
  ShieldCheck,
} from 'lucide-react'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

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

const CreateItemPage = () => {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [serverError, setServerError] = useState(null)

  const {
    register,
    handleSubmit,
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
    },
  })

  const selectedType = watch('type', 'found')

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

  const removeImage = () => {
    setImageFile(null)
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setImagePreview(null)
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
      let imageUrl = null

      if (imageFile) {
        imageUrl = await uploadImage(imageFile)
      }

      const insertData = {
        finder_id: user.id,
        title: formData.title,
        type: formData.type,
        kategori: formData.kategori,
        description: formData.description || null,
        location: formData.location || null,
        event_date: formData.event_date || null,
        verification_question: formData.verification_question || null,
        verification_answer: formData.verification_answer || null,
        image_url: imageUrl,
      }

      const { data, error: insertError } = await supabase
        .from('items')
        .insert(insertData)
        .select()
        .single()

      if (insertError) throw insertError

      navigate(`/items/${data.id}`)
    } catch (err) {
      setServerError(err.message || 'Gagal membuat laporan barang.')
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 animate-fade-in">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors rounded-lg hover:bg-gray-50 px-3 py-1.5 -ml-3"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </button>

      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-lg shadow-gray-100/50 sm:p-8">
        {/* Icon Header */}
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 shadow-sm mb-5">
          <Upload className="h-7 w-7 text-white" />
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-1">Laporkan Barang</h1>
        <p className="text-sm text-gray-500 mb-6">
          Isi detail barang yang kamu temukan atau hilangkan.
        </p>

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
              className={`rounded-xl border px-3 py-2.5 text-base sm:text-sm shadow-sm resize-none transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.description ? 'border-red-500 focus:ring-red-500' : 'border-gray-200'
              }`}
            />
            {errors.description && <p className="text-xs text-red-600">{errors.description.message}</p>}
          </div>

          {/* Lokasi */}
          <Input
            label="Lokasi"
            id="location"
            placeholder="contoh: Gedung F Lantai 2, Fakultas Ilmu Komputer"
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
                  Buat pertanyaan yang hanya bisa dijawab pemilik asli, contoh: &quot;Stiker apa di laptop ini?&quot;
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
                  Tulis jawaban yang benar untuk memverifikasi pengklaim. Jawaban ini <strong>rahasia</strong> dan hanya dapat dilihat oleh Admin Posko.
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
                Laporan barang hilang kamu akan otomatis dicocokkan oleh sistem dan petugas Posko Satpam UNSRI saat ada barang temuan baru yang serupa. Kamu akan menerima notifikasi begitu ada kecocokan.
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
                <img src={imagePreview} alt="Preview Barang" className="h-48 w-full object-cover" />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute right-3 top-3 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-black/60 p-2 text-white hover:bg-black/80 transition-colors cursor-pointer"
                  aria-label="Hapus foto"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-gray-200 py-10 transition-all duration-200 hover:border-blue-400 hover:bg-blue-50/30">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100">
                  <ImagePlus className="h-6 w-6 text-gray-400" aria-hidden="true" />
                </div>
                <span className="text-sm text-gray-500">Klik untuk upload foto atau jepret kamera</span>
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
            <Upload className="h-4 w-4" />
            {isSubmitting ? 'Menyimpan...' : 'Buat Laporan'}
          </Button>
        </form>
      </div>
    </div>
  )
}

export default CreateItemPage
