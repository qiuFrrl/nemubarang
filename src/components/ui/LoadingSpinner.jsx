import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ text = 'Memuat...' }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
      <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      <p className="text-sm text-gray-500">{text}</p>
    </div>
  );
};

export default LoadingSpinner;

