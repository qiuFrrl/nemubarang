import { Loader2 } from 'lucide-react';

// animasi loading berputar untuk tombol atau proses tunggu singkat
const LoadingSpinner = ({ text = 'Memuat...', size = 'default' }) => {
  const sizes = {
    small: 'h-4 w-4',
    default: 'h-8 w-8',
    large: 'h-12 w-12',
  };

  if (size === 'small') {
    return <Loader2 className={`${sizes[size]} animate-spin text-blue-600`} />;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-blue-400/20 animate-ping" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
          <Loader2 className={`${sizes[size]} animate-spin text-blue-600`} />
        </div>
      </div>
      <p className="text-sm font-medium text-gray-500 animate-pulse-soft">{text}</p>
    </div>
  );
};

export default LoadingSpinner;
