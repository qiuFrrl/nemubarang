import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { loginSchema } from '../schemas/authSchema'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from?.pathname ?? '/'
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (values) => {
    setServerError('')
    const { error } = await signIn(values)
    if (error) return setServerError('Email atau password salah')
    reset()
    navigate(redirectTo, { replace: true })
  }

  return (
    <div className="mx-auto mt-16 max-w-sm rounded-xl border p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-bold">Masuk</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <input {...register('email')} placeholder="Email" className="w-full rounded border p-2" />
          {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
        </div>
        <div>
          <input type="password" {...register('password')} placeholder="Password" className="w-full rounded border p-2" />
          {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
        </div>
        {serverError && <p className="text-sm text-red-600">{serverError}</p>}
        <button disabled={isSubmitting} className="w-full rounded bg-blue-600 p-2 text-white disabled:opacity-50">
          {isSubmitting ? 'Memproses...' : 'Masuk'}
        </button>
      </form>
      <p className="mt-3 text-sm">Belum punya akun? <Link to="/register" className="text-blue-600">Daftar</Link></p>
    </div>
  )
}