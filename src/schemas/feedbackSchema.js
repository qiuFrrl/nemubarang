import { z } from 'zod'

export const feedbackSchema = z.object({
  message: z
    .string()
    .min(5, 'Masukan minimal 5 karakter')
    .max(1000, 'Masukan maksimal 1000 karakter'),
})
