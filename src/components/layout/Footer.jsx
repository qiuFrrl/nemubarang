import { Heart } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-2 text-sm text-gray-500 sm:flex-row sm:justify-between">
          <p>&copy; {currentYear} NemuBarang. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Dibuat dengan <Heart className="h-4 w-4 text-red-500" /> di Indonesia
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

