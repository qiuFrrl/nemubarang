import { Heart, Search } from 'lucide-react';

// bagian kaki halaman (footer) dengan tahun otomatis
const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200/60 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2 text-blue-600 font-bold">
            <Search className="h-5 w-5" />
            <span>NemuBarang</span>
          </div>
          <div className="flex flex-col items-center gap-1 sm:items-end">
            <p className="text-sm text-gray-500">
              &copy; {currentYear} NemuBarang. All rights reserved.
            </p>
            <p className="flex items-center gap-1 text-xs text-gray-400">
              Dibuat dengan <Heart className="h-3 w-3 text-red-400 fill-red-400" /> di Indonesia
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
