import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import {
  ArrowLeft,
  Users,
  Shield,
  User,
  RefreshCw,
  Search,
  FileBadge,
  X,
} from 'lucide-react'
import Button from '../components/ui/Button'
import { TableSkeleton } from '../components/ui/Skeleton'

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const AdminUsersPage = () => {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [confirmModal, setConfirmModal] = useState(null) // { profile, newRole }
  const [identityModal, setIdentityModal] = useState(null)

  // ambil daftar semua akun pengguna dari tabel profiles
  const fetchUsers = async () => {
    setLoading(true)
    setError(null)

    try {
      const { data, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError

      setUsers(data ?? [])
    } catch (err) {
      setError(err.message || 'Gagal memuat data pengguna.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  // ubah role user (user biasa <-> admin) setelah dikonfirmasi di modal
  const confirmToggleRole = async () => {
    if (!confirmModal) return
    const { profile, newRole } = confirmModal
    setUpdatingId(profile.id)
    setConfirmModal(null)

    try {
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', profile.id)

      if (updateError) throw updateError

      setUsers((prev) =>
        prev.map((u) => (u.id === profile.id ? { ...u, role: newRole } : u))
      )
    } catch (err) {
      setError(err.message || 'Gagal mengubah role pengguna.')
    } finally {
      setUpdatingId(null)
    }
  }

  // saring daftar pengguna berdasarkan nama, email, no hp, atau role
  const filteredUsers = users.filter((u) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return (
      u.full_name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.phone?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
      {/* Back */}
      <Link
        to="/admin"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors rounded-lg hover:bg-gray-50 px-3 py-1.5 -ml-3"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Admin Dashboard
      </Link>

      {/* Header */}
      <div className="mb-8 flex items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 shadow-sm flex-shrink-0">
          <Users className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manajemen Pengguna</h1>
          <p className="mt-1 text-gray-500">
            Kelola pengguna dan atur role akses mereka.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6 relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Cari nama, email, atau nomor HP..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 py-3.5 pl-12 pr-4 text-sm text-gray-900 shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-colors"
        />
      </div>

      {/* Content */}
      {loading ? (
        <TableSkeleton rows={6} cols={4} />
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 py-16">
          <p className="text-red-600 font-medium">{error}</p>
          <Button variant="outline" className="mt-4" onClick={fetchUsers}>
            <RefreshCw className="h-4 w-4" />
            Coba Lagi
          </Button>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm text-gray-500">
            {filteredUsers.length} pengguna ditemukan
          </p>

          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            {/* Table header */}
            <div className="hidden sm:grid sm:grid-cols-5 gap-4 border-b border-gray-100 bg-gray-50/80 px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-gray-400">
              <span className="col-span-2">Pengguna</span>
              <span>Telepon</span>
              <span>Terdaftar</span>
              <span className="text-right">Role</span>
            </div>

            {filteredUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100">
                  <Users className="h-8 w-8 text-gray-400" />
                </div>
                <p className="mt-4 text-sm text-gray-500">Tidak ada pengguna ditemukan.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredUsers.map((profile) => {
                  const isSelf = profile.id === currentUser.id
                  const isAdmin = profile.role === 'admin'

                  return (
                    <div
                      key={profile.id}
                      className="flex flex-col gap-3 px-5 py-4 sm:grid sm:grid-cols-5 sm:items-center sm:gap-4 hover:bg-gray-50/80 transition-colors"
                    >
                      {/* Name & Email */}
                      <div className="col-span-2 flex items-center gap-3">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-sm ${isAdmin ? 'bg-amber-500' : 'bg-blue-600'}`}>
                          {isAdmin ? (
                            <Shield className="h-4.5 w-4.5 text-white" />
                          ) : (
                            <User className="h-4.5 w-4.5 text-white" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {profile.full_name || 'Tanpa Nama'}
                            {isSelf && (
                              <span className="ml-1.5 inline-flex items-center bg-blue-600 text-white px-2 py-0.5 rounded-md text-[10px] font-semibold">Kamu</span>
                            )}
                          </p>
                          <p className="text-xs text-gray-500 truncate">{profile.email || '-'}</p>
                        </div>
                      </div>

                      {/* Phone */}
                      <p className="text-sm text-gray-600">{profile.phone || '-'}</p>

                      {/* Created & Identity */}
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm text-gray-500">{formatDate(profile.created_at)}</p>
                        {profile.identity_photo_url && (
                          <button
                            type="button"
                            onClick={() => setIdentityModal(profile)}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-50 border border-blue-200 px-2 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
                          >
                            <FileBadge className="h-3.5 w-3.5" aria-hidden="true" />
                            KPM/KTP
                          </button>
                        )}
                      </div>

                      {/* Role toggle */}
                      <div className="sm:text-right">
                        {isSelf ? (
                          <span className="inline-flex rounded-xl bg-amber-50 border border-amber-300 px-3 py-1 text-xs font-bold text-amber-900 shadow-xs">
                            Admin (Kamu)
                          </span>
                        ) : (
                          <button
                            onClick={() =>
                              setConfirmModal({
                                profile,
                                newRole: isAdmin ? 'user' : 'admin',
                              })
                            }
                            disabled={updatingId !== null}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all duration-200 cursor-pointer ${
                              isAdmin
                                ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 hover:border-red-300'
                                : 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 hover:border-blue-300'
                            } disabled:opacity-50`}
                          >
                            {updatingId === profile.id
                              ? 'Mengubah...'
                              : isAdmin
                                ? 'Turunkan ke Pengguna'
                                : 'Jadikan Admin'}
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* modal konfirmasi sebelum ubah role user jadi admin atau user biasa */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-gray-100 animate-scale-up">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 mb-4">
              <Shield className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              {confirmModal.newRole === 'admin'
                ? 'Jadikan Pengguna Sebagai Admin?'
                : 'Cabut Hak Akses Admin?'}
            </h3>
            <p className="mt-2 text-sm text-gray-600 leading-relaxed">
              {confirmModal.newRole === 'admin'
                ? `Pengguna "${confirmModal.profile.full_name || confirmModal.profile.email}" akan dapat melihat data sensitif seperti foto identitas KPM dan kunci jawaban verifikasi klaim barang.`
                : `Hak akses administratif "${confirmModal.profile.full_name || confirmModal.profile.email}" akan dicabut dan kembali menjadi pengguna biasa.`}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setConfirmModal(null)}
                className="!text-xs"
              >
                Batal
              </Button>
              <Button
                variant={confirmModal.newRole === 'admin' ? 'primary' : 'danger'}
                onClick={confirmToggleRole}
                className="!text-xs"
              >
                {confirmModal.newRole === 'admin'
                  ? 'Ya, Jadikan Admin'
                  : 'Ya, Cabut Admin'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* modal lihat foto KPM/KTP milik pengguna */}
      {identityModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
          onClick={() => setIdentityModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl border border-gray-100 animate-scale-up"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  Foto Identitas (KPM / KTP)
                </h3>
                <p className="text-xs text-gray-500">
                  {identityModal.full_name || identityModal.email || 'Pengguna'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIdentityModal(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100 transition-colors"
                aria-label="Tutup modal foto identitas"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-950 flex items-center justify-center p-2">
              <img
                src={identityModal.identity_photo_url}
                alt={`Foto KPM/KTP ${identityModal.full_name || ''}`}
                className="max-h-[65vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminUsersPage
