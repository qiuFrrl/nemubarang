import { Link } from 'react-router-dom';
import { Search, MapPin, ShieldCheck } from 'lucide-react';
import Button from '../components/ui/Button';
import WeatherWidget from '../components/common/WeatherWidget';

const features = [
  {
    icon: Search,
    title: 'Laporkan Barang Hilang',
    description: 'Cari barang yang kamu hilangkan dengan mudah. Buat laporan dan biarkan komunitas membantu.',
  },
  {
    icon: MapPin,
    title: 'Laporkan Barang Temuan',
    description: 'Temukan barang orang lain? Laporkan agar pemiliknya bisa menemukannya kembali.',
  },
  {
    icon: ShieldCheck,
    title: 'Verifikasi oleh Admin',
    description: 'Setiap laporan diverifikasi oleh admin untuk memastikan keamanan dan keaslian.',
  },
];

const HomePage = () => {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Temukan Barangmu yang Hilang
            </h1>
            <p className="mt-6 text-lg text-blue-100 sm:text-xl">
              NemuBarang adalah platform lost &amp; found yang menghubungkan
              penemu dan pencari barang hilang. Gratis dan mudah digunakan.
            </p>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Link to="/register">
                <Button className="bg-orange-500 text-blue-700 hover:bg-orange-700 focus:ring-white px-6 py-3 text-base">
                  Mulai Sekarang
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" className="border-white text-white hover:bg-white/10 px-6 py-3 text-base">
                  Masuk
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Weather Widget */}
      <div className="-mt-8 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <WeatherWidget />
      </div>

      {/* Features */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-gray-900">
            Bagaimana NemuBarang Bekerja?
          </h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                  <Icon className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">{title}</h3>
                <p className="mt-2 text-sm text-gray-600">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

