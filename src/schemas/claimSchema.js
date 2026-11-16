import { z } from 'zod'

export const claimSchema = z.object({
  message: z
    .string()
    .min(10, 'Jawaban verifikasi minimal 10 karakter')
    .max(1000, 'Jawaban verifikasi maksimal 1000 karakter'),
})
