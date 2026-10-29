import { Users, FileText, ShieldAlert } from 'lucide-react';

const AdminDashboardPage = () => {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Kelola laporan dan pengguna platform NemuBarang.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AdminCard
          icon={FileText}
          title="Total Laporan"
          value="0"
          description="Laporan yang perlu diverifikasi"
        />
        <AdminCard
          icon={Users}
          title="Total Pengguna"
          value="0"
          description="Pengguna terdaftar"
        />
        <AdminCard
          icon={ShieldAlert}
          title="Laporan Pending"
          value="0"
          description="Menunggu verifikasi admin"
        />
      </div>
    </div>
  );
};

const AdminCard = ({ icon: Icon, title, value, description }) => {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
          <Icon className="h-5 w-5 text-amber-600" />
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

export default AdminDashboardPage;

