import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { profileSchema } from '../schemas/profileSchema'
import { resetPasswordSchema } from '../schemas/authSchema'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'
import {
  UserCircle,
  Mail,
  Shield,
  Calendar,
  Save,
  CheckCircle,
  ShieldCheck,
  LogOut,
  KeyRound,
} from 'lucide-react'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import LoadingSpinner from '../components/ui/LoadingSpinner'

// halaman profil akun user: lihat data akun, ubah nama/hp, dan ganti password
const ProfilePage = () => {
  const { user, profile, fetchProfile, signOut, updatePassword } = useAuth()
  const [submitError, setSubmitError] = useState('')
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    values: {
      full_name: profile?.full_name ?? '',
      phone: profile?.phone ?? '',
    },
  })

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors, isSubmitting: isPasswordSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  // simpan perubahan nama lengkap dan nomor telepon ke tabel profiles
  const onSubmit = async (formData) => {
    setSubmitError('')
    setSubmitSuccess(false)

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: formData.full_name,
        phone: formData.phone,
      })
      .eq('id', user.id)

    if (error) {
      const normalizedError = error.message?.toLowerCase() ?? ''
      const phoneAlreadyUsed =
        normalizedError.includes('profiles_phone_unique') ||
        normalizedError.includes('duplicate key')

      setSubmitError(
        phoneAlreadyUsed
          ? 'Nomor telepon telah digunakan.'
          : error.message
      )
      return
    }

    await fetchProfile(user.id)
    setSubmitSuccess(true)
    setTimeout(() => setSubmitSuccess(false), 3000)
  }

  // simpan kata sandi baru langsung lewat AuthContext
  const onPasswordSubmit = async ({ password }) => {
    setPasswordError('')
    setPasswordSuccess(false)

    const { error } = await updatePassword(password)
    if (error) {
      setPasswordError(error.message || 'Gagal mengubah kata sandi. Silakan coba lagi.')
      return
    }

    setPasswordSuccess(true)
    resetPasswordForm()
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-in space-y-6">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 animate-pulse rounded-2xl bg-slate-200" />
          <div className="space-y-2">
            <div className="h-6 w-36 animate-pulse rounded-lg bg-slate-200" />
            <div className="h-4 w-48 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-6 space-y-4 shadow-xs">
          <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
          <div className="space-y-3">
            <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-6 space-y-4 shadow-xs">
          <div className="h-5 w-28 animate-pulse rounded bg-slate-200" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>
    )
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-in">
      {/* bagian header profil saya */}
      <div className="mb-8 flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 shadow-sm">
          <UserCircle className="h-7 w-7 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Profil Saya</h1>
          <p className="text-sm text-gray-500">Kelola informasi akun kamu</p>
        </div>
      </div>

      {/* kartu info akun (email, role, tanggal gabung) */}
      <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-base font-bold text-gray-900">Informasi Akun</h2>
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50">
              <Mail className="h-4 w-4 text-blue-500" />
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-600">Email</span>
              <p className="font-medium text-gray-900">{user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50">
              <Shield className="h-4 w-4 text-indigo-500" />
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-600">Peran Akun</span>
              <p className="mt-0.5">
                <span className="inline-flex rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                  {profile.role === 'admin' ? 'Admin Kampus' : 'Mahasiswa UNSRI'}
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50">
              <Calendar className="h-4 w-4 text-green-500" />
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-600">Bergabung Sejak</span>
              <p className="font-medium text-gray-900">{formatDate(profile.created_at)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* form ubah nama lengkap dan nomor telepon */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-base font-bold text-gray-900">Edit Profil</h2>

        {submitSuccess && (
          <div className="mb-5 flex items-center gap-2 rounded-xl bg-green-50 border border-green-100 px-4 py-3 text-sm font-medium text-green-700">
            <CheckCircle className="h-4 w-4" />
            Profil berhasil diperbarui!
          </div>
        )}

        {submitError && (
          <div className="mb-5 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Nama Lengkap"
            placeholder="Masukkan nama lengkap"
            error={errors.full_name?.message}
            register={register('full_name')}
          />

          <div className="space-y-1.5">
            <Input
              label="Nomor Telepon"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="Contoh: 08123456789"
              error={errors.phone?.message}
              register={register('phone')}
            />
            <p className="text-xs text-gray-500 flex items-start gap-1.5 leading-relaxed pt-1">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              Nomor telepon hanya digunakan oleh admin Posko Satpam UNSRI untuk koordinasi serah terima barang fisik dan tidak dipublikasikan ke publik.
            </p>
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-center gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting || !isDirty}
              className="w-full sm:w-auto"
              onClick={() => reset()}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting ? (
                <LoadingSpinner size="small" />
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Simpan Perubahan
                </>
              )}
            </Button>
          </div>
        </form>
      </div>

      {/* bagian keamanan akun: ganti kata sandi dan tombol logout */}
      <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-bold text-gray-900">Keamanan & Sesi Akun</h2>
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-gray-50 border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 shrink-0">
                <KeyRound className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Kata Sandi</h3>
                <p className="text-xs text-gray-500">Ubah kata sandi akun kamu secara langsung.</p>
              </div>
            </div>
            {passwordSuccess && (
              <p className="text-sm font-medium text-emerald-700">Kata sandi berhasil diubah.</p>
            )}
          </div>

          {passwordError && (
            <div className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600" role="alert">
              {passwordError}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              label="Kata Sandi Baru"
              id="newPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Minimal 6 karakter"
              register={registerPassword('password')}
              error={passwordErrors.password?.message}
            />
            <Input
              label="Konfirmasi Kata Sandi Baru"
              id="confirmNewPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Ulangi kata sandi baru"
              register={registerPassword('confirmPassword')}
              error={passwordErrors.confirmPassword?.message}
            />
            <div className="sm:col-span-2">
              <Button type="submit" disabled={isPasswordSubmitting} className="w-full sm:w-auto">
                {isPasswordSubmitting ? 'Menyimpan...' : 'Ubah Kata Sandi'}
              </Button>
            </div>
          </form>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-red-50/40 border border-red-100">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600 shrink-0">
                <LogOut className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-red-900">Keluar dari Akun</h3>
                <p className="text-xs text-red-700/80">Akhiri sesi penggunaan NemuBarang di perangkat ini.</p>
              </div>
            </div>
            <Button
              type="button"
              variant="danger"
              onClick={signOut}
              className="w-full sm:w-auto text-xs"
            >
              Keluar (Sign Out)
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
