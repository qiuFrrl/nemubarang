import { useAuth } from '../hooks/useAuth';
import { Package, Eye, ClipboardList } from 'lucide-react';

const roleLabels = {
  pencari: 'Pencari',
  penemu: 'Penemu',
  admin: 'Admin',
};

const DashboardPage = () => {
  const { user, userRole } = useAuth();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Selamat datang, <span className="font-medium">{user?.email}</span>!
          Kamu login sebagai{' '}
          <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
            {roleLabels[userRole] ?? userRole}
          </span>
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardCard
          icon={Package}
          title="Barang Hilang"
          value="0"
          description="Laporan barang hilang kamu"
        />
        <DashboardCard
          icon={Eye}
          title="Barang Temuan"
          value="0"
          description="Barang temuan yang dilaporkan"
        />
        <DashboardCard
          icon={ClipboardList}
          title="Status Klaim"
          value="0"
          description="Klaim yang sedang diproses"
        />
      </div>
    </div>
  );
};

const DashboardCard = ({ icon: Icon, title, value, description }) => {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
          <Icon className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-gray-600">{description}</p>
    </div>
  );
};

export default DashboardPage;

