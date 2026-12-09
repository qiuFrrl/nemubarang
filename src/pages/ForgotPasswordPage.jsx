import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { forgotPasswordSchema } from '../schemas/authSchema'
import { useAuth } from '../context/AuthContext'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { KeyRound, AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react'

// halaman lupa password untuk kirim link pemulihan ke email user
const ForgotPasswordPage = () => {
  const { resetPassword } = useAuth()
  const [serverError, setServerError] = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [targetEmail, setTargetEmail] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema) })

  // kirim link reset password ke email yang diketik
  const onSubmit = async ({ email }) => {
    setServerError('')
    try {
      const { error } = await resetPassword(email)
      if (error) throw error
      setTargetEmail(email)
      setEmailSent(true)
    } catch (err) {
      setServerError(err.message || 'Gagal mengirim email reset password. Pastikan email terdaftar.')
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
              <h1 className="mt-5 text-2xl font-bold text-gray-900">Periksa Email Kamu</h1>
              <p className="mt-3 text-sm text-gray-600 leading-relaxed">
                Kami telah mengirimkan tautan untuk mengatur ulang kata sandi ke:
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-gray-50 px-3 py-1.5 text-sm font-semibold text-gray-800 border border-gray-200">
                <Mail className="h-4 w-4 text-blue-600" aria-hidden="true" />
                {targetEmail}
              </div>
              <p className="mt-4 text-xs text-gray-400">
                Klik tautan di dalam email untuk membuat password baru. Jangan lupa periksa folder spam jika tidak menemukannya.
              </p>

              <div className="mt-8 space-y-3">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setEmailSent(false)}
                >
                  Kirim Ulang Email
                </Button>
                <Button to="/login" variant="primary" className="w-full">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Kembali ke Halaman Masuk
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 shadow-sm">
                  <KeyRound className="h-6 w-6 text-white" aria-hidden="true" />
                </div>
                <h1 className="mt-5 text-2xl font-bold text-gray-900">Lupa Password?</h1>
                <p className="mt-2 text-sm text-gray-500">
                  Masukkan email akunmu dan kami akan mengirimkan instruksi untuk mengatur ulang password.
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
                  label="Email Terdaftar"
                  id="email"
                  type="email"
                  placeholder="nama@email.com"
                  register={register('email')}
                  error={errors.email?.message}
                />

                <Button type="submit" disabled={isSubmitting} className="mt-1 w-full !py-3">
                  {isSubmitting ? 'Mengirim Tautan...' : 'Kirim Tautan Reset'}
                </Button>

                <div className="text-center">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-blue-600 transition-colors"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Kembali ke Halaman Masuk
                  </Link>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ForgotPasswordPage
