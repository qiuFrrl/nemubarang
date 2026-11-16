import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import {
  Search,
  MapPin,
  Calendar,
  Tag,
  PackageSearch,
  Filter,
  RefreshCw,
  Eye,
  Plus,
} from 'lucide-react'
import Button from '../components/ui/Button'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const KATEGORI_OPTIONS = [
  { value: '', label: 'Semua Kategori' },
  { value: 'elektronik', label: 'Elektronik' },
  { value: 'dokumen', label: 'Dokumen' },
  { value: 'tas', label: 'Tas' },
  { value: 'dompet', label: 'Dompet' },
  { value: 'pakaian', label: 'Pakaian' },
  { value: 'kunci', label: 'Kunci' },
  { value: 'lainnya', label: 'Lainnya' },
]

const TYPE_OPTIONS = [
  { value: '', label: 'Semua Jenis' },
  { value: 'found', label: 'Barang Ditemukan' },
  { value: 'lost', label: 'Barang Hilang' },
]

const STATUS_BADGE = {
  open: { text: 'Tersedia', className: 'bg-green-100 text-green-700' },
  claimed: { text: 'Diklaim', className: 'bg-yellow-100 text-yellow-700' },
  returned: { text: 'Diserahkan', className: 'bg-gray-100 text-gray-500' },
}

const TYPE_BADGE = {
  found: { text: 'Ditemukan', className: 'bg-blue-100 text-blue-700' },
  lost: { text: 'Hilang', className: 'bg-red-100 text-red-700' },
}

const KATEGORI_BADGE_COLORS = {
  elektronik: 'bg-purple-100 text-purple-700',
  dokumen: 'bg-sky-100 text-sky-700',
  tas: 'bg-amber-100 text-amber-700',
  dompet: 'bg-emerald-100 text-emerald-700',
  pakaian: 'bg-pink-100 text-pink-700',
  kunci: 'bg-orange-100 text-orange-700',
  lainnya: 'bg-gray-100 text-gray-600',
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const ItemsPage = () => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // filter & search state
  const [searchQuery, setSearchQuery] = useState('')
  const [filterKategori, setFilterKategori] = useState('')
  const [filterType, setFilterType] = useState('')
  const [sortBy, setSortBy] = useState('newest')

  const fetchItems = async () => {
    setLoading(true)
    setError(null)

    try {
      let query = supabase.from('items').select('*')

      // apply filters server-side
      if (filterKategori) {
        query = query.eq('kategori', filterKategori)
      }
      if (filterType) {
        query = query.eq('type', filterType)
      }

      // sort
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

  // client-side search filter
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Daftar Barang</h1>
          <p className="mt-2 text-gray-600">
            Cari dan temukan barang yang hilang atau ditemukan di sekitar kampus.
          </p>
        </div>
        <Link to="/items/create">
          <Button className="w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            Laporkan Barang
          </Button>
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="mb-8 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Cari judul, deskripsi, atau lokasi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        {/* Filter Row */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
            <Filter className="h-4 w-4" />
            <span>Filter:</span>
          </div>

          <select
            value={filterKategori}
            onChange={(e) => setFilterKategori(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <LoadingSpinner />
          <p className="mt-4 text-sm text-gray-500">Memuat data barang...</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 py-16">
          <p className="text-red-600 font-medium">{error}</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={fetchItems}
          >
            <RefreshCw className="h-4 w-4" />
            Coba Lagi
          </Button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <PackageSearch className="h-16 w-16 text-gray-300" />
          <h3 className="mt-4 text-lg font-semibold text-gray-700">
            Tidak ada barang ditemukan
          </h3>
          <p className="mt-2 max-w-md text-sm text-gray-500">
            {searchQuery || filterKategori || filterType
              ? 'Coba ubah kata kunci atau filter pencarian kamu.'
              : 'Belum ada barang yang dilaporkan saat ini.'}
          </p>
        </div>
      ) : (
        <>
          {/* Results count */}
          <p className="mb-4 text-sm text-gray-500">
            Menampilkan {filteredItems.length} barang
          </p>

          {/* Items Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const statusBadge = STATUS_BADGE[item.status] ?? STATUS_BADGE.open
              const typeBadge = TYPE_BADGE[item.type] ?? TYPE_BADGE.found
              const kategoriBadgeColor =
                KATEGORI_BADGE_COLORS[item.kategori] ?? KATEGORI_BADGE_COLORS.lainnya

              return (
                <div
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                >
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden bg-gray-100">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <PackageSearch className="h-12 w-12 text-gray-300" />
                      </div>
                    )}

                    {/* Type badge overlay */}
                    <span
                      className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${typeBadge.className}`}
                    >
                      {typeBadge.text}
                    </span>

                    {/* Status badge overlay */}
                    <span
                      className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadge.className}`}
                    >
                      {statusBadge.text}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="text-base font-semibold text-gray-900 line-clamp-1">
                      {item.title}
                    </h3>

                    {item.description && (
                      <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                        {item.description}
                      </p>
                    )}

                    {/* Meta */}
                    <div className="mt-3 flex flex-col gap-1.5 text-xs text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <Tag className="h-3.5 w-3.5" />
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${kategoriBadgeColor}`}
                        >
                          {item.kategori.charAt(0).toUpperCase() + item.kategori.slice(1)}
                        </span>
                      </div>

                      {item.location && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" />
                          <span className="line-clamp-1">{item.location}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          {item.event_date
                            ? formatDate(item.event_date)
                            : formatDate(item.created_at)}
                        </span>
                      </div>
                    </div>

                    {/* Action */}
                    <div className="mt-auto pt-4">
                      <Link to={`/items/${item.id}`}>
                        <Button variant="outline" className="w-full">
                          <Eye className="h-4 w-4" />
                          Lihat Detail
                        </Button>
                      </Link>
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
