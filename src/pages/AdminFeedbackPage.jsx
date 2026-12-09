import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import {
  MessageSquare,
  Trash2,
  RefreshCw,
  Mail,
  User,
  Calendar,
  Inbox,
  ArrowLeft,
  Search,
  AlertTriangle,
} from 'lucide-react'
import Button from '../components/ui/Button'
import { FeedbackListSkeleton } from '../components/ui/Skeleton'

const AdminFeedbackPage = () => {
  const [feedbacks, setFeedbacks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteModal, setDeleteModal] = useState(null) // feedback object to delete

  // ambil semua masukan/feedback dari tabel feedback
  const fetchFeedbacks = async () => {
    setLoading(true)
    setError(null)

    try {
      const { data, error: fetchError } = await supabase
        .from('feedback')
        .select('*')
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError
      setFeedbacks(data || [])
    } catch (err) {
      setError(err.message || 'Gagal memuat masukan.')
    } finally {
      setLoading(false)
    }
  }

  // hapus masukan dari database setelah admin klik konfirmasi di modal
  const confirmDelete = async () => {
    if (!deleteModal) return
    const id = deleteModal.id
    setDeleting(id)
    setDeleteModal(null)

    try {
      const { error: delError } = await supabase
        .from('feedback')
        .delete()
        .eq('id', id)

      if (delError) throw delError
      setFeedbacks((prev) => prev.filter((f) => f.id !== id))
    } catch (err) {
      setError(err.message || 'Gagal menghapus masukan.')
    } finally {
      setDeleting(null)
    }
  }

  // saring daftar masukan sesuai kata kunci pencarian
  const filteredFeedbacks = feedbacks.filter((fb) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return (
      fb.name?.toLowerCase().includes(q) ||
      fb.email?.toLowerCase().includes(q) ||
      fb.message?.toLowerCase().includes(q)
    )
  })

  useEffect(() => {
    fetchFeedbacks()
  }, [])

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
        <div className="mb-8 flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 w-48 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-4 w-64 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
        <FeedbackListSkeleton count={4} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center animate-fade-in">
        <p className="text-red-600 font-medium">{error}</p>
        <Button variant="outline" className="mt-4" onClick={fetchFeedbacks}>
          <RefreshCw className="h-4 w-4" />
          Coba Lagi
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-in">
      {/* Back */}
      <Link
        to="/admin"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors rounded-lg hover:bg-gray-50 px-3 py-1.5 -ml-3"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Admin Dashboard
      </Link>

      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-gray-900">Masukan & Saran</h1>
            <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
              {feedbacks.length}
            </span>
          </div>
          <p className="mt-2 text-sm text-gray-500">
            Semua masukan dan saran dari civitas akademika UNSRI.
          </p>
        </div>
        <Button variant="outline" onClick={fetchFeedbacks}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari masukan berdasarkan nama, email, atau isi pesan..."
            className="w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 py-2.5 text-base sm:text-sm shadow-xs focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {filteredFeedbacks.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-16 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 mb-4">
            <Inbox className="h-8 w-8 text-gray-400" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">
            {searchQuery ? 'Tidak Ada Masukan yang Cocok' : 'Belum Ada Masukan'}
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            {searchQuery
              ? 'Coba gunakan kata kunci pencarian yang lain.'
              : 'Belum ada pengguna yang mengirimkan masukan atau saran.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredFeedbacks.map((fb) => (
            <div
              key={fb.id}
              className="group rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-xs transition-all duration-200 hover:shadow-md hover:border-gray-300"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 font-bold text-sm">
                    {(fb.name || fb.email || 'P')[0].toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-2">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-gray-900">
                        <User className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
                        {fb.name || fb.email || 'Pengguna'}
                      </div>
                      {fb.email && (
                        <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                          <Mail className="h-3 w-3 text-gray-400" aria-hidden="true" />
                          {fb.email}
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 text-xs text-gray-400">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        {new Date(fb.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>

                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {fb.message}
                    </p>

                    {/* Quick Response Actions */}
                    {fb.email && (
                      <div className="mt-3 flex items-center gap-2">
                        <a
                          href={`mailto:${fb.email}?subject=Tanggapan%20Masukan%20NemuBarang%20UNSRI`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors"
                        >
                          <Mail className="h-3 w-3" aria-hidden="true" />
                          Balas Email Pengguna
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setDeleteModal(fb)}
                  disabled={deleting === fb.id}
                  className="shrink-0 rounded-xl p-2.5 text-gray-400 transition-all hover:bg-red-50 hover:text-red-600 hover:border-red-200 border border-transparent disabled:opacity-50 cursor-pointer"
                  aria-label="Hapus masukan"
                  title="Hapus masukan"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* modal konfirmasi sebelum hapus masukan */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-gray-100 animate-scale-up">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-700 mb-4">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              Hapus Masukan Ini?
            </h3>
            <p className="mt-2 text-sm text-gray-600 leading-relaxed">
              Pesan dari <strong>{deleteModal.name || deleteModal.email || 'Pengguna'}</strong> akan dihapus secara permanen dari basis data.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setDeleteModal(null)}
                className="!text-xs"
              >
                Batal
              </Button>
              <Button
                variant="danger"
                onClick={confirmDelete}
                className="!text-xs"
              >
                Ya, Hapus Masukan
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminFeedbackPage
