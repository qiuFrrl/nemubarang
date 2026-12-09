import { Home, Search } from 'lucide-react';
import Button from '../components/ui/Button';

// halaman 404 kalau user membuka alamat URL yang tidak ada
const NotFoundPage = () => {
  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 animate-fade-in">
      <div className="text-center">
        <div className="relative mx-auto w-fit">
          <span className="text-[120px] font-black leading-none text-blue-600 sm:text-[160px]">
            404
          </span>
        </div>
        <h2 className="mt-2 text-xl font-bold text-gray-900">Halaman Tidak Ditemukan</h2>
        <p className="mt-3 text-gray-500 max-w-md mx-auto">
          Halaman yang kamu cari mungkin sudah dipindahkan atau tidak tersedia lagi.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button to="/" variant="primary" className="w-full sm:w-auto">
            <Home className="h-4 w-4" aria-hidden="true" />
            Ke Beranda
          </Button>
          <Button to="/items" variant="outline" className="w-full sm:w-auto">
            <Search className="h-4 w-4" aria-hidden="true" />
            Cari Barang
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
