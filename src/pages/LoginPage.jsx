import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { loginSchema } from '../schemas/authSchema'
import { useAuth } from '../context/AuthContext'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { LogIn, AlertCircle } from 'lucide-react'

// halaman masuk akun user
const LoginPage = () => {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // simpan halaman tujuan sebelum user disuruh login agar nanti balik ke sana
  const redirectTo =
    typeof location.state?.from === 'string'
      ? location.state.from
      : (location.state?.from?.pathname ?? '/dashboard')
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) })

  // proses login dan tampilkan pesan yang jelas kalau email belum dikonfirmasi
  const onSubmit = async (values) => {
    setServerError('')
    const { error } = await signIn(values)
    if (error) {
      if (error.message?.toLowerCase().includes('email not confirmed')) {
        return setServerError(
          'Email kamu belum dikonfirmasi. Silakan periksa kotak masuk atau spam email kamu untuk verifikasi pendaftaran.'
        )
      }
      return setServerError('Email atau password salah. Silakan periksa kembali.')
    }
    navigate(redirectTo, { replace: true })
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-12 sm:py-16 animate-fade-in">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8 shadow-xl shadow-gray-200/50">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 shadow-sm">
              <LogIn className="h-6 w-6 text-white" />
            </div>
            <h1 className="mt-5 text-2xl font-bold text-gray-900">Selamat Datang</h1>
            <p className="mt-2 text-sm text-gray-500">
              Belum punya akun?{' '}
              <Link to="/register" className="font-semibold text-blue-600 hover:text-blue-700 transition-colors">
                Daftar di sini
              </Link>
            </p>
          </div>

          {serverError && (
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-red-50 border border-red-100 p-3.5 text-sm text-red-600">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 flex flex-col gap-5">
            <Input
              label="Email"
              id="email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              register={register('email')}
              error={errors.email?.message}
            />

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="text-sm font-semibold text-gray-700">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  Lupa password?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Masukkan password"
                register={register('password')}
                error={errors.password?.message}
              />
            </div>

            <Button type="submit" disabled={isSubmitting} className="mt-1 w-full !py-3">
              {isSubmitting ? 'Memproses...' : 'Masuk'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
