import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  Send,
  CheckCircle,
  Package,
  MapPin,
  Clock,
  FileSearch,
  Upload,
  ShieldCheck,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import heroBg from '../assets/images/unsri_landmark_idl.jpg';

// halaman utama (beranda) aplikasi NemuBarang
const HomePage = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  // arahkan ke halaman daftar barang sambil bawa kata kunci pencarian (?q=...)
  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/items?q=${encodeURIComponent(q)}` : '/items');
  };

  return (
    <div className="animate-fade-in">
      {/* bagian hero (banner utama paling atas di halaman beranda) */}
      <section className="relative overflow-hidden bg-blue-700 text-white">
        {/* foto latar belakang kampus UNSRI pakai inline CSS */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-no-repeat"
          style={{
            backgroundImage: `url(${heroBg})`,
            backgroundPosition: 'center',
            backgroundSize: 'cover',
          }}
        />
        {/* lapisan gelap transparan biru biar teks di atas foto tetap terbaca */}
        <div aria-hidden="true" className="absolute inset-0 bg-blue-900/65" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            {/* judul dan subjudul hero */}
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl animate-fade-in-up">
              Temukan Barangmu
              <span className="block mt-2 text-sky-200">yang Hilang</span>
            </h1>

            <p className="mt-6 text-lg text-white/80 sm:text-xl max-w-2xl mx-auto leading-relaxed">
              Platform Lost &amp; Found Kampus UNSRI — hubungkan penemu dan
              pencari barang hilang dengan verifikasi aman.
            </p>

            {/* form pencarian cepat di bagian hero */}
            <form onSubmit={handleSearch} className="mt-10 mx-auto max-w-xl">
              <div className="flex items-center gap-2 rounded-2xl bg-white p-1.5 shadow-lg shadow-blue-900/20 focus-within:ring-2 focus-within:ring-blue-300 transition-shadow">
                <Search className="ml-3 h-5 w-5 text-gray-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari dompet, kunci, laptop..."
                  aria-label="Cari barang hilang"
                  className="flex-1 bg-transparent px-2 py-2.5 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none"
                />
                <Button
                  type="submit"
                  variant="primary"
                  className="!px-5 !py-2.5 !text-sm shrink-0"
                >
                  Cari
                </Button>
              </div>
            </form>

            {/* tombol utama hero (beda tampilan kalau user sudah login vs belum) */}
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              {user ? (
                <>
                  <Button
                    to="/items/create"
                    variant="orange"
                    className="!px-8 !py-3.5 !text-base !font-bold shadow-xl hover:shadow-2xl"
                  >
                    Laporkan Temuan
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    to="/dashboard"
                    variant="outline"
                    className="!bg-transparent !border-white/30 !text-white hover:!bg-white/10 !px-8 !py-3.5 !text-base"
                  >
                    Ke Dashboard
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    to="/register"
                    variant="orange"
                    className="!px-8 !py-3.5 !text-base !font-bold shadow-xl hover:shadow-2xl"
                  >
                    Mulai Sekarang
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    to="/items"
                    variant="outline"
                    className="!bg-transparent !border-white/30 !text-white hover:!bg-white/10 !px-8 !py-3.5 !text-base"
                  >
                    Lihat Semua Barang
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* hiasan lengkungan gelombang di bagian bawah hero */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" className="w-full">
            <path
              d="M0 80L60 68.9C120 57.8 240 35.6 360 28.9C480 22.2 600 31.1 720 35.6C840 40 960 40 1080 35.6C1200 31.1 1320 22.2 1380 17.8L1440 13.3V80H1380C1320 80 1200 80 1080 80C960 80 840 80 720 80C600 80 480 80 360 80C240 80 120 80 60 80H0Z"
              fill="#f8fafc"
            />
          </svg>
        </div>
      </section>

      <CampusStats />

     
      <RecentItems />

    
      <HowItWorks />

      
      <FeedbackSection />
    </div>
  );
};

// komponen statistik ringkas jumlah laporan dan barang yang sudah kembali
const CampusStats = () => {
  const [stats, setStats] = useState({ total: 0, returned: 0, active: 0 });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [totalRes, returnedRes, activeRes] = await Promise.all([
          supabase.from('items').select('*', { count: 'exact', head: true }),
          supabase
            .from('items')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'returned'),
          supabase
            .from('items')
            .select('*', { count: 'exact', head: true })
            .eq('type', 'lost')
            .eq('status', 'open'),
        ]);
        setStats({
          total: totalRes.count ?? 0,
          returned: returnedRes.count ?? 0,
          active: activeRes.count ?? 0,
        });
      } catch {
       
      } finally {
        setLoaded(true);
      }
    };
    fetchStats();
  }, []);

  return (
    <section className="-mt-5 relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-center gap-6 sm:gap-10 rounded-2xl border border-gray-100 bg-white px-6 py-5 shadow-sm">
        <StatCell value={stats.total} label="Barang Dilaporkan" color="text-blue-700" loaded={loaded} />
        <div className="h-8 w-px bg-gray-200" />
        <StatCell value={stats.returned} label="Berhasil Kembali" color="text-emerald-600" loaded={loaded} />
        <div className="h-8 w-px bg-gray-200" />
        <StatCell value={stats.active} label="Masih Dicari" color="text-amber-600" loaded={loaded} />
      </div>
    </section>
  );
};

const StatCell = ({ value, label, color, loaded }) => (
  <div className="text-center min-w-0">
    <p className={`text-2xl font-bold tabular-nums ${color}`}>
      {loaded ? value : '—'}
    </p>
    <p className="text-xs font-medium text-gray-500 mt-0.5 truncate">{label}</p>
  </div>
);


// bagian untuk menampilkan 6 barang terbaru yang masih berstatus open
const RecentItems = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // ambil 6 barang terbaru dari Supabase saat halaman dibuka
  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const { data } = await supabase
          .from('items')
          .select('id, title, kategori, location, image_url, created_at, type')
          .eq('status', 'open')
          .order('created_at', { ascending: false })
          .limit(6);
        setItems(data || []);
      } catch {
        /* silent */
      } finally {
        setLoading(false);
      }
    };
    fetchRecent();
  }, []);

  if (!loading && items.length === 0) return null;

  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Barang Temuan Terbaru</h2>
          <Link
            to="/items"
            className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
          >
            Lihat semua <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((k) => (
              <div
                key={k}
                className="flex gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-xs"
              >
                <div className="h-20 w-20 animate-pulse rounded-xl bg-slate-200 shrink-0" />
                <div className="min-w-0 flex-1 flex flex-col justify-center space-y-2">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Link
                key={item.id}
                to={`/items/${item.id}`}
                className="group flex gap-4 rounded-xl border border-gray-100 bg-white p-4 transition-all hover:shadow-md hover:border-blue-200"
              >
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="h-20 w-20 rounded-xl object-cover shrink-0 bg-gray-100"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-blue-50 shrink-0">
                    <Package className="h-8 w-8 text-blue-300" />
                  </div>
                )}
                <div className="min-w-0 flex flex-col justify-center">
                  <h3 className="font-semibold text-gray-900 truncate group-hover:text-blue-700 transition-colors">
                    {item.title}
                  </h3>
                  {item.location && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-gray-500 truncate">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {item.location}
                    </p>
                  )}
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                    <Clock className="h-3 w-3 shrink-0" />
                    {new Date(item.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

// daftar 3 langkah cara kerja aplikasi NemuBarang
const steps = [
  {
    icon: FileSearch,
    title: 'Cari atau Laporkan',
    desc: 'Kehilangan barang? Cari langsung di katalog. Menemukan barang orang lain? Buat laporan temuan lengkap dengan foto dan lokasi.',
    link: '/items',
    linkLabel: 'Buka Katalog',
  },
  {
    icon: Upload,
    title: 'Ajukan Klaim Kepemilikan',
    desc: 'Temukan barangmu di katalog? Jawab pertanyaan verifikasi dari penemu dan unggah identitas (KPM/KTP) untuk mengklaim.',
    link: '/items',
    linkLabel: 'Cari Barangmu',
  },
  {
    icon: ShieldCheck,
    title: 'Verifikasi & Serah Terima',
    desc: 'Admin memeriksa jawaban dan identitasmu. Jika cocok, ambil barang di posko kampus UNSRI Indralaya atau Bukit.',
    link: null,
    linkLabel: null,
  },
];

// bagian cara kerja 3 langkah di halaman beranda
const HowItWorks = () => (
  <section className="py-20 bg-gray-50/80 border-t border-gray-100">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <h2 className="text-2xl font-bold text-gray-900 text-center">
        Bagaimana NemuBarang Bekerja?
      </h2>
      <p className="mt-3 text-center text-sm text-gray-500 max-w-lg mx-auto">
        Tiga langkah untuk menemukan atau mengembalikan barang di kampus UNSRI
      </p>

      <div className="mt-14 grid gap-10 lg:grid-cols-3">
        {steps.map((step, i) => {
          const Icon = step.icon;
          return (
            <div key={step.title} className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white shadow-sm">
                {i + 1}
              </div>
              <div>
                <h3 className="flex items-center gap-2 font-bold text-gray-900">
                  <Icon className="h-4 w-4 text-blue-600 shrink-0" />
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                  {step.desc}
                </p>
                {step.link && (
                  <Link
                    to={step.link}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    {step.linkLabel}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);

// bagian form masukan & saran dari pengguna
const FeedbackSection = () => {
  const { user, profile } = useAuth();
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const textareaRef = useRef(null);

  // atur tinggi kotak teks otomatis mengikuti panjang ketikan user
  const handleInput = (e) => {
    setMessage(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 220)}px`;
    }
  };

  // kirim pesan masukan ke tabel feedback di Supabase
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      setError('Silakan masuk terlebih dahulu untuk mengirim masukan.');
      return;
    }

    const trimmed = message.trim();
    if (!trimmed || trimmed.length < 5) {
      setError('Masukan minimal 5 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      const { error: insertError } = await supabase.from('feedback').insert({
        user_id: user.id,
        name: profile?.full_name || user.email?.split('@')[0] || 'Pengguna',
        email: user.email,
        message: trimmed,
      });

      if (insertError) throw insertError;

      setSubmitted(true);
      setMessage('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    } catch (err) {
      setError(err.message || 'Gagal mengirim masukan. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-20 bg-white border-t border-gray-100">
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
        <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
          Masukan &amp; Saran
        </h2>
        <p className="mt-3 text-base text-gray-500">
          Punya kritik, ide, atau saran untuk NemuBarang? Tulis masukanmu di bawah ini.
        </p>

        {submitted ? (
          <div className="mt-8 rounded-2xl bg-emerald-50 p-6 text-center border border-emerald-100 animate-fade-in">
            <CheckCircle className="mx-auto h-8 w-8 text-emerald-600 mb-2" />
            <p className="text-sm font-semibold text-emerald-900">
              Terima kasih atas masukanmu!
            </p>
            <p className="text-xs text-emerald-700 mt-1">
              Saranmu sangat berarti untuk pengembangan platform ini.
            </p>
            <button
              onClick={() => setSubmitted(false)}
              className="mt-4 text-xs font-semibold text-emerald-800 underline hover:text-emerald-900"
            >
              Kirim masukan lagi
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 text-left">
            {!user && (
              <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-700 text-center">
                Silakan{' '}
                <Link to="/login" className="font-semibold underline hover:text-amber-900">
                  masuk
                </Link>{' '}
                terlebih dahulu untuk mengirim masukan.
              </div>
            )}

            {error && (
              <p className="mb-3 text-xs text-red-600 font-medium text-center">{error}</p>
            )}

            <div className="relative rounded-2xl border border-gray-200 bg-white p-2.5 shadow-sm focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
              <label htmlFor="feedback-input" className="sr-only">
                Masukan dan saran
              </label>
              <textarea
                id="feedback-input"
                ref={textareaRef}
                value={message}
                onChange={handleInput}
                rows={1}
                disabled={!user || submitting}
                placeholder={
                  user
                    ? 'Tulis kritik atau saran kamu di sini...'
                    : 'Masuk untuk menulis masukan...'
                }
                className="w-full resize-none bg-transparent px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none disabled:text-gray-500 overflow-y-auto leading-relaxed"
                style={{ minHeight: '48px' }}
              />
              <div className="flex items-center justify-between border-t border-gray-100 pt-2 px-1 mt-1">
                <span className="text-[11px] text-gray-500 truncate max-w-[200px]">
                  {user ? user.email : ''}
                </span>
                <Button
                  type="submit"
                  variant="primary"
                  className="!px-6 !py-2 !text-xs !font-semibold shrink-0"
                  disabled={!user || submitting || !message.trim()}
                >
                  {submitting ? (
                    'Mengirim...'
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      Kirim
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};

export default HomePage;
