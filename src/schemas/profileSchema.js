import { z } from 'zod'

// aturan validasi form edit profil (nama lengkap dan nomor hp format 08)
export const profileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(3, 'Nama lengkap minimal 3 karakter')
    .max(100, 'Nama lengkap maksimal 100 karakter'),
  phone: z
    .string()
    .trim()
    .regex(/^08[0-9]{8,13}$/, 'Nomor telepon harus diawali 08 dan berisi 10–15 digit angka'),
})
