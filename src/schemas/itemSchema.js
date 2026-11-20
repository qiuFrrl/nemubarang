import { z } from 'zod'

export const KATEGORI_VALUES = [
  'elektronik',
  'dokumen',
  'tas',
  'dompet',
  'pakaian',
  'kunci',
  'lainnya',
]

export const TYPE_VALUES = ['found', 'lost']

export const itemSchema = z.object({
  title: z
    .string()
    .min(3, 'Judul minimal 3 karakter')
    .max(100, 'Judul maksimal 100 karakter'),
  description: z
    .string()
    .max(2000, 'Deskripsi maksimal 2000 karakter')
    .optional()
    .or(z.literal('')),
  type: z.enum(TYPE_VALUES, { required_error: 'Pilih jenis barang' }),
  kategori: z.enum(KATEGORI_VALUES, { required_error: 'Pilih kategori' }),
  location: z
    .string()
    .max(200, 'Lokasi maksimal 200 karakter')
    .optional()
    .or(z.literal('')),
  event_date: z.string().optional().or(z.literal('')),
  verification_question: z
    .string()
    .max(500, 'Pertanyaan verifikasi maksimal 500 karakter')
    .optional()
    .or(z.literal('')),
  verification_answer: z
    .string()
    .max(500, 'Jawaban verifikasi maksimal 500 karakter')
    .optional()
    .or(z.literal('')),
})
