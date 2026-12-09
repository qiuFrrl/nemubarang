import { z } from 'zod'

// aturan validasi form login
export const loginSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
})

// aturan validasi form daftar akun (termasuk format hp 08 dan cocokin password)
export const registerSchema = z
  .object({
    fullName: z.string().trim().min(3, 'Nama minimal 3 karakter'),
    email: z.string().trim().email('Email tidak valid'),
    phone: z
      .string()
      .trim()
      .regex(/^08[0-9]{8,13}$/, 'Nomor telepon harus diawali 08 dan berisi 10–15 digit angka'),
    password: z.string().min(6, 'Password minimal 6 karakter'),
    confirmPassword: z.string().min(1, 'Konfirmasi password wajib diisi'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Password tidak cocok',
    path: ['confirmPassword'],
  })

// aturan validasi form lupa password
export const forgotPasswordSchema = z.object({
  email: z.string().email('Format email tidak valid'),
})

// aturan validasi form ganti password baru
export const resetPasswordSchema = z
  .object({
    password: z.string().min(6, 'Password baru minimal 6 karakter'),
    confirmPassword: z.string().min(1, 'Konfirmasi password wajib diisi'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Password tidak cocok',
    path: ['confirmPassword'],
  })
