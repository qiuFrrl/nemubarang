import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { registerSchema } from '../schemas/authSchema'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { UserPlus, AlertCircle, CheckCircle2, Mail, ArrowRight } from 'lucide-react'

const RegisterPage = () => {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [registeredEmail, setRegisteredEmail] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async ({ fullName, email, phone, password }) => {
    setServerError('')
    const { data, error } = await signUp({ email, password, fullName, phone })
    if (error) {
      const normalizedError = error.message?.toLowerCase() ?? ''
      const phoneAlreadyUsed =
        normalizedError.includes('profiles_phone_unique') ||
        normalizedError.includes('duplicate key')

      return setServerError(
        phoneAlreadyUsed
          ? 'Nomor telepon telah digunakan.'
          : normalizedError.includes('database error saving new user')
            ? 'Pendaftaran gagal diproses. Silakan coba lagi beberapa saat.'
            : error.message ?? 'Gagal mendaftar. Silakan coba lagi.'
      )
    }
    if (data?.session) {
      navigate('/dashboard')
    } else {
      setRegisteredEmail(email)
      setEmailSent(true)
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-16 animate-fade-in">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8 shadow-xl shadow-gray-200/50">
          {emailSent ? (
            <div className="text-center animate-fade-in">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 shadow-sm">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <h1 className="mt-5 text-2xl font-bold text-gray-900">Pendaftaran Berhasil!</h1>
              <p className="mt-3 text-sm text-gray-600 leading-relaxed">
                Kami telah mengirimkan tautan konfirmasi pendaftaran ke alamat email:
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-gray-50 px-3 py-1.5 text-sm font-semibold text-gray-800 border border-gray-200">
                <Mail className="h-4 w-4 text-blue-600" aria-hidden="true" />
                {registeredEmail}
              </div>
              <p className="mt-4 text-xs text-gray-500 leading-relaxed">
                Silakan buka email kamu dan klik tautan aktivasi untuk mengonfirmasi akun sebelum masuk.
              </p>
              <div className="mt-7">
                <Button to="/login" variant="primary" className="w-full">
                  Lanjut ke Halaman Masuk
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 shadow-sm">
                  <UserPlus className="h-6 w-6 text-white" aria-hidden="true" />
                </div>
                <h1 className="mt-5 text-2xl font-bold text-gray-900">Buat Akun Baru</h1>
                <p className="mt-2 text-sm text-gray-500">
                  Sudah punya akun?{' '}
                  <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700 transition-colors">
                    Masuk di sini
                  </Link>
                </p>
              </div>

              {serverError && (
                <div className="mt-5 flex items-center gap-2 rounded-xl bg-red-50 border border-red-100 p-3.5 text-sm text-red-600" role="alert">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                  {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="mt-7 flex flex-col gap-5">
                <Input label="Nama Lengkap" id="fullName" type="text" placeholder="Masukkan nama lengkap" register={register('fullName')} error={errors.fullName?.message} />
                <Input label="Email" id="email" type="email" placeholder="nama@email.com" register={register('email')} error={errors.email?.message} />
                <Input label="Nomor Telepon" id="phone" type="tel" placeholder="08123456789" register={register('phone')} error={errors.phone?.message} />
                <Input label="Password" id="password" type="password" placeholder="Minimal 6 karakter" register={register('password')} error={errors.password?.message} />
                <Input label="Konfirmasi Password" id="confirmPassword" type="password" placeholder="Ulangi password" register={register('confirmPassword')} error={errors.confirmPassword?.message} />

                <Button type="submit" disabled={isSubmitting} className="mt-1 w-full !py-3">
                  {isSubmitting ? 'Memproses...' : 'Daftar'}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
