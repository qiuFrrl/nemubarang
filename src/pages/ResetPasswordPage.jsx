import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { resetPasswordSchema } from '../schemas/authSchema'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { Lock, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react'

// halaman untuk buat password baru setelah klik link dari email
const ResetPasswordPage = () => {
  const { updatePassword } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState(false)
  const [validatingSession, setValidatingSession] = useState(true)
  const [isRecoverySession, setIsRecoverySession] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(resetPasswordSchema) })

  // cek apakah user masuk ke halaman ini lewat link reset password yang sah
  useEffect(() => {
    // Check if recovery token is present in hash or active session exists
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session) {
          setIsRecoverySession(true)
        } else {
          // Listen to PASSWORD_RECOVERY event
          const { data: { subscription } } = supabase.auth.onAuthStateChange((event, currentSession) => {
            if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && currentSession)) {
              setIsRecoverySession(true)
            }
          })
          return () => subscription.unsubscribe()
        }
      } catch (err) {
        console.error('Session check error:', err)
      } finally {
        setValidatingSession(false)
      }
    }

    checkSession()
  }, [])

  // simpan password baru ke akun Supabase
  const onSubmit = async ({ password }) => {
    setServerError('')
    try {
      const { error } = await updatePassword(password)
      if (error) throw error
      setSuccess(true)
    } catch (err) {
      setServerError(err.message || 'Gagal mengatur ulang kata sandi. Silakan coba lagi.')
    }
  }

  if (validatingSession) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center px-4 py-16 animate-fade-in">
        <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 sm:p-8 space-y-4 shadow-xl shadow-gray-200/50">
          <div className="mx-auto h-14 w-14 animate-pulse rounded-2xl bg-slate-200" />
          <div className="mx-auto h-6 w-48 animate-pulse rounded bg-slate-200" />
          <div className="mx-auto h-4 w-64 animate-pulse rounded bg-slate-100" />
          <div className="pt-4 space-y-3">
            <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-slate-200" />
          </div>
        </div>
      </div>
    )
  }

  if (!isRecoverySession && !success) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center px-4 py-16 animate-fade-in">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8 text-center shadow-xl shadow-gray-200/50">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 shadow-sm">
              <AlertCircle className="h-7 w-7" aria-hidden="true" />
            </div>
            <h1 className="mt-5 text-2xl font-bold text-gray-900">Tautan Kedaluwarsa</h1>
            <p className="mt-3 text-sm text-gray-600 leading-relaxed">
              Tautan pemulihan kata sandi tidak valid atau telah kedaluwarsa. Silakan minta tautan baru.
            </p>
            <div className="mt-7">
              <Button to="/forgot-password" variant="primary" className="w-full">
                Minta Tautan Baru
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-16 animate-fade-in">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8 shadow-xl shadow-gray-200/50">
          {success ? (
            <div className="text-center animate-fade-in">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 shadow-sm">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <h1 className="mt-5 text-2xl font-bold text-gray-900">Password Berhasil Diubah</h1>
              <p className="mt-3 text-sm text-gray-600 leading-relaxed">
                Kata sandi baru kamu telah disimpan. Kamu sekarang dapat masuk menggunakan password baru.
              </p>
              <div className="mt-8">
                <Button to="/dashboard" variant="primary" className="w-full">
                  Lanjut ke Dashboard
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 shadow-sm">
                  <Lock className="h-6 w-6 text-white" aria-hidden="true" />
                </div>
                <h1 className="mt-5 text-2xl font-bold text-gray-900">Atur Password Baru</h1>
                <p className="mt-2 text-sm text-gray-500">
                  Buat kata sandi baru yang kuat dan mudah diingat.
                </p>
              </div>

              {serverError && (
                <div className="mt-5 flex items-center gap-2 rounded-xl bg-red-50 border border-red-100 p-3.5 text-sm text-red-600" role="alert">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                  {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="mt-7 flex flex-col gap-5">
                <Input
                  label="Password Baru"
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Minimal 6 karakter"
                  register={register('password')}
                  error={errors.password?.message}
                />

                <Input
                  label="Konfirmasi Password Baru"
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Ulangi password baru"
                  register={register('confirmPassword')}
                  error={errors.confirmPassword?.message}
                />

                <Button type="submit" disabled={isSubmitting} className="mt-1 w-full !py-3">
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Password Baru'}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ResetPasswordPage
