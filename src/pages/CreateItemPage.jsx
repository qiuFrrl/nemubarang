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
    },
  })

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
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </button>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Laporkan Barang</h1>
        <p className="text-sm text-gray-500 mb-6">
          Isi detail barang yang kamu temukan atau hilangkan.
        </p>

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

          {/* Pertanyaan Verifikasi */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="verification_question" className="text-sm font-medium text-gray-700">
              Pertanyaan Verifikasi <span className="text-gray-400 font-normal">(opsional)</span>
            </label>
            <p className="text-xs text-gray-400">
              Buat pertanyaan yang hanya bisa dijawab pemilik asli, contoh: "Stiker apa di laptop ini?"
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
                <img src={imagePreview} alt="Preview" className="h-48 w-full object-cover" />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute right-2 top-2 rounded-full bg-black/50 p-1 text-white hover:bg-black/70 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 py-8 transition-colors hover:border-blue-400 hover:bg-blue-50/30">
                <ImagePlus className="h-8 w-8 text-gray-400" />
                <span className="text-sm text-gray-500">Klik untuk upload foto</span>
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
