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
} from 'lucide-react'
import Button from '../components/ui/Button'
import LoadingSpinner from '../components/ui/LoadingSpinner'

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

  const toggleRole = async (userId, currentRole) => {
    if (userId === currentUser.id) return // can't change own role
    setUpdatingId(userId)

    try {
      const newRole = currentRole === 'admin' ? 'user' : 'admin'

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId)

      if (updateError) throw updateError

      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      )
    } catch (err) {
      setError(err.message || 'Gagal mengubah role pengguna.')
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredUsers = users.filter((u) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return (
      u.full_name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.phone?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/admin"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Admin Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Manajemen Pengguna</h1>
        <p className="mt-2 text-gray-600">
          Kelola pengguna dan atur role akses mereka.
        </p>
      </div>

      {/* Search */}
      <div className="mb-6 relative">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Cari nama, email, atau nomor HP..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <LoadingSpinner />
          <p className="mt-4 text-sm text-gray-500">Memuat data pengguna...</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 py-16">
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

          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            {/* Table header */}
            <div className="hidden sm:grid sm:grid-cols-5 gap-4 border-b border-gray-100 bg-gray-50 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
              <span className="col-span-2">Pengguna</span>
              <span>Telepon</span>
              <span>Terdaftar</span>
              <span className="text-right">Role</span>
            </div>

            {filteredUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Users className="h-12 w-12 text-gray-300" />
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
                      className="flex flex-col gap-3 px-5 py-4 sm:grid sm:grid-cols-5 sm:items-center sm:gap-4"
                    >
                      {/* Name & Email */}
                      <div className="col-span-2 flex items-center gap-3">
                        <div className={`flex h-9 w-9 items-center justify-center rounded-full ${isAdmin ? 'bg-amber-100' : 'bg-blue-100'}`}>
                          {isAdmin ? (
                            <Shield className="h-4 w-4 text-amber-600" />
                          ) : (
                            <User className="h-4 w-4 text-blue-600" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {profile.full_name || 'Tanpa Nama'}
                            {isSelf && (
                              <span className="ml-1.5 text-xs text-blue-500 font-normal">(Kamu)</span>
                            )}
                          </p>
                          <p className="text-xs text-gray-500 truncate">{profile.email || '-'}</p>
                        </div>
                      </div>

                      {/* Phone */}
                      <p className="text-sm text-gray-600">{profile.phone || '-'}</p>

                      {/* Created */}
                      <p className="text-sm text-gray-500">{formatDate(profile.created_at)}</p>

                      {/* Role toggle */}
                      <div className="sm:text-right">
                        {isSelf ? (
                          <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
                            Admin
                          </span>
                        ) : (
                          <button
                            onClick={() => toggleRole(profile.id, profile.role)}
                            disabled={updatingId !== null}
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                              isAdmin
                                ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            } disabled:opacity-50`}
                          >
                            {updatingId === profile.id
                              ? 'Mengubah...'
                              : isAdmin
                                ? 'Admin ✕'
                                : 'User → Admin'}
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
    </div>
  )
}

export default AdminUsersPage
