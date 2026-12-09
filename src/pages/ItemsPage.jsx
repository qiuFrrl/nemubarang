import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import {
  Search,
  MapPin,
  Calendar,
  Tag,
  PackageSearch,
  SlidersHorizontal,
  RefreshCw,
  Eye,
  Plus,
  X,
} from 'lucide-react'
import Button from '../components/ui/Button'
import { ItemCardSkeleton } from '../components/ui/Skeleton'

const KATEGORI_OPTIONS = [
  { value: '', label: 'Semua Kategori' },
  { value: 'elektronik', label: 'Elektronik' },
  { value: 'dokumen', label: 'Dokumen' },
  { value: 'tas', label: 'Tas' },
  { value: 'dompet', label: 'Dompet' },
  { value: 'pakaian', label: 'Pakaian' },
  { value: 'kunci', label: 'Kunci' },
  { value: 'tumbler', label: 'Botol / Tumbler' },
  { value: 'aksesoris', label: 'Aksesoris' },
  { value: 'buku', label: 'Buku & Alat Tulis' },
  { value: 'lainnya', label: 'Lainnya' },
]

const TYPE_OPTIONS = [
  { value: '', label: 'Semua Jenis' },
  { value: 'found', label: 'Barang Ditemukan' },
  { value: 'lost', label: 'Barang Hilang' },
]

const STATUS_BADGE = {
  open: { text: 'Tersedia', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  claimed: { text: 'Diklaim', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  returned: { text: 'Diserahkan', className: 'bg-slate-50 text-slate-600 border-slate-200' },
}

const TYPE_BADGE = {
  found: { text: 'Ditemukan', className: 'bg-blue-500 text-white' },
  lost: { text: 'Hilang', className: 'bg-red-500 text-white' },
}

const KATEGORI_BADGE_COLORS = {
  elektronik: 'bg-purple-50 text-purple-600',
  dokumen: 'bg-sky-50 text-sky-600',
  tas: 'bg-amber-50 text-amber-600',
  dompet: 'bg-emerald-50 text-emerald-600',
  pakaian: 'bg-pink-50 text-pink-600',
  kunci: 'bg-orange-50 text-orange-600',
  tumbler: 'bg-cyan-50 text-cyan-600',
  aksesoris: 'bg-indigo-50 text-indigo-600',
  buku: 'bg-teal-50 text-teal-600',
  lainnya: 'bg-gray-50 text-gray-500',
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// halaman katalog barang hilang & temuan lengkap dengan pencarian dan filter
const ItemsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [filterKategori, setFilterKategori] = useState('')
  const [filterType, setFilterType] = useState('')
  const [sortBy, setSortBy] = useState('newest')

  useEffect(() => {
    const q = searchParams.get('q')
    if (q !== null && q !== searchQuery) {
      setSearchQuery(q)
    }
  }, [searchParams])

  // ambil data barang dari Supabase berdasarkan filter kategori, jenis, dan urutan
  const fetchItems = async () => {
    setLoading(true)
    setError(null)

    try {
      let query = supabase.from('items').select('*')

      if (filterKategori) {
        query = query.eq('kategori', filterKategori)
      }
      if (filterType) {
        query = query.eq('type', filterType)
      }

      const ascending = sortBy === 'oldest'
      query = query.order('created_at', { ascending })

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError

      setItems(data ?? [])
    } catch (err) {
      setError(err.message || 'Gagal memuat data barang.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchItems()
  }, [filterKategori, filterType, sortBy])

  // saring daftar barang di browser berdasarkan kata kunci pencarian
  const filteredItems = items.filter((item) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return (
      item.title?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      item.location?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-in">
      {/* bagian header judul halaman daftar barang & tombol lapor */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Daftar Barang</h1>
          <p className="mt-2 text-gray-500">
            Cari dan temukan barang yang hilang atau ditemukan di sekitar kampus.
          </p>
        </div>
        <Button to="/items/create" className="w-full sm:w-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Laporkan Barang
        </Button>
      </div>

      {/* kotak pencarian dan filter kategori/jenis/urutan */}
      <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        {/* input kata kunci pencarian */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Cari judul, deskripsi, atau lokasi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-gray-50/50 py-3.5 pl-12 pr-12 text-base sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('')
                setSearchParams({})
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Hapus kata kunci pencarian"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* baris dropdown filter kategori, jenis barang, dan urutan */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-600">
            <SlidersHorizontal className="h-4 w-4 text-blue-600" />
            <span>Filter:</span>
          </div>

          <select
            value={filterKategori}
            onChange={(e) => setFilterKategori(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-base sm:text-sm text-gray-700 shadow-sm focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
          >
            {KATEGORI_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-base sm:text-sm text-gray-700 shadow-sm focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
          >
            {TYPE_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-base sm:text-sm text-gray-700 shadow-sm focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
          </select>

          {(searchQuery || filterKategori || filterType) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('')
                setFilterKategori('')
                setFilterType('')
                setSearchParams({})
              }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors sm:ml-auto"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* bagian daftar kartu barang (atau skeleton loading / pesan kosong) */}
      {loading ? (
        <ItemCardSkeleton count={6} />
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-100 bg-red-50 py-16">
          <p className="text-red-600 font-medium">{error}</p>
          <Button variant="outline" className="mt-4" onClick={fetchItems}>
            <RefreshCw className="h-4 w-4" />
            Coba Lagi
          </Button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-50">
            <PackageSearch className="h-10 w-10 text-gray-300" />
          </div>
          <h3 className="mt-5 text-lg font-bold text-gray-700">
            Tidak ada barang ditemukan
          </h3>
          <p className="mt-2 max-w-md text-sm text-gray-500">
            {searchQuery || filterKategori || filterType
              ? 'Coba ubah kata kunci atau filter pencarian kamu.'
              : 'Belum ada barang yang dilaporkan saat ini.'}
          </p>
          {(searchQuery || filterKategori || filterType) && (
            <Button
              variant="outline"
              className="mt-5"
              onClick={() => {
                setSearchQuery('')
                setFilterKategori('')
                setFilterType('')
                setSearchParams({})
              }}
            >
              Reset Semua Filter
            </Button>
          )}
        </div>
      ) : (
        <>
          <p className="mb-5 text-sm font-medium text-gray-600">
            Menampilkan {filteredItems.length} barang
          </p>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const statusBadge = STATUS_BADGE[item.status] ?? STATUS_BADGE.open
              const typeBadge = TYPE_BADGE[item.type] ?? TYPE_BADGE.found
              const kategoriBadgeColor =
                KATEGORI_BADGE_COLORS[item.kategori] ?? KATEGORI_BADGE_COLORS.lainnya

              return (
                <div
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1"
                >
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden bg-gray-100">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <PackageSearch className="h-12 w-12 text-gray-200" />
                      </div>
                    )}

                    <span
                      className={`absolute left-3 top-3 rounded-lg px-2.5 py-1 text-xs font-bold shadow-sm ${typeBadge.className}`}
                    >
                      {typeBadge.text}
                    </span>

                    <span
                      className={`absolute right-3 top-3 rounded-lg border px-2.5 py-1 text-xs font-semibold ${statusBadge.className}`}
                    >
                      {statusBadge.text}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-base font-bold text-gray-900 line-clamp-1">
                      {item.title}
                    </h3>

                    {item.description && (
                      <p className="mt-1.5 text-sm text-gray-600 line-clamp-2">
                        {item.description}
                      </p>
                    )}

                    <div className="mt-4 flex flex-col gap-2 text-xs text-gray-600">
                      <div className="flex items-center gap-2">
                        <Tag className="h-3.5 w-3.5" />
                        <span
                          className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${kategoriBadgeColor}`}
                        >
                          {item.kategori.charAt(0).toUpperCase() + item.kategori.slice(1)}
                        </span>
                      </div>

                      {item.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5" />
                          <span className="line-clamp-1">{item.location}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          {item.event_date
                            ? formatDate(item.event_date)
                            : formatDate(item.created_at)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-auto pt-5">
                      <Button to={`/items/${item.id}`} variant="outline" className="w-full">
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        Lihat Detail
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

export default ItemsPage
