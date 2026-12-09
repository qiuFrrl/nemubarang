import { z } from 'zod'

// daftar pilihan kategori dan jenis laporan barang yang diizinkan
export const KATEGORI_VALUES = [
  'elektronik',
  'dokumen',
  'tas',
  'dompet',
  'pakaian',
  'kunci',
  'tumbler',
  'aksesoris',
  'buku',
  'lainnya',
]

export const TYPE_VALUES = ['found', 'lost']

// aturan validasi form lapor dan edit barang (judul, tanggal max 1 tahun, dan verifikasi)
export const itemSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, 'Judul minimal 3 karakter')
      .max(100, 'Judul maksimal 100 karakter'),
    description: z
      .string()
      .trim()
      .max(2000, 'Deskripsi maksimal 2000 karakter')
      .optional()
      .or(z.literal('')),
    type: z.enum(TYPE_VALUES, { required_error: 'Pilih jenis barang' }),
    kategori: z.enum(KATEGORI_VALUES, { required_error: 'Pilih kategori' }),
    location: z
      .string()
      .trim()
      .max(200, 'Lokasi maksimal 200 karakter')
      .optional()
      .or(z.literal('')),
    event_date: z
      .string()
      .optional()
      .or(z.literal(''))
      .refine((val) => {
        if (!val) return true
        const chosen = new Date(val)
        if (Number.isNaN(chosen.getTime())) return false
        const today = new Date()
        today.setHours(23, 59, 59, 999)
        const oneYearAgo = new Date()
        oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)
        oneYearAgo.setHours(0, 0, 0, 0)
        return chosen <= today && chosen >= oneYearAgo
      }, 'Tanggal kejadian harus dalam 1 tahun terakhir dan tidak boleh melebihi hari ini'),
    verification_question: z
      .string()
      .trim()
      .max(500, 'Pertanyaan verifikasi maksimal 500 karakter')
      .optional()
      .or(z.literal('')),
    verification_answer: z
      .string()
      .trim()
      .max(500, 'Jawaban verifikasi maksimal 500 karakter')
      .optional()
      .or(z.literal('')),
  })
  .refine(
    (data) =>
      data.type !== 'found' ||
      !data.verification_question?.trim() ||
      Boolean(data.verification_answer?.trim()),
    {
      message: 'Jawaban verifikasi wajib diisi jika pertanyaan verifikasi diisi',
      path: ['verification_answer'],
    }
  )
