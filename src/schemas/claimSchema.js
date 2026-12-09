import { z } from 'zod'

// aturan validasi jawaban verifikasi saat user mengajukan klaim barang
export const claimSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Jawaban verifikasi wajib diisi (minimal 1 karakter)')
    .max(1000, 'Jawaban verifikasi maksimal 1000 karakter'),
})
