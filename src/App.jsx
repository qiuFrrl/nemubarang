import { Routes, Route } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import ProtectedRoute from './routes/ProtectedRoute'
import PublicOnlyRoute from './routes/PublicOnlyRoute'
import RoleRoute from './routes/RoleRoute'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import DashboardPage from './pages/DashboardPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import AdminClaimsPage from './pages/AdminClaimsPage'
import AdminUsersPage from './pages/AdminUsersPage'
import AdminFeedbackPage from './pages/AdminFeedbackPage'
import ItemsPage from './pages/ItemsPage'
import ItemDetailPage from './pages/ItemDetailPage'
import CreateItemPage from './pages/CreateItemPage'
import EditItemPage from './pages/EditItemPage'
import MyClaimsPage from './pages/MyClaimsPage'
import ProfilePage from './pages/ProfilePage'
import PanduanPage from './pages/PanduanPage'
import NotFoundPage from './pages/NotFoundPage'

// mengatur semua rute halaman aplikasi (publik, login, user, dan admin)
const App = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* halaman yang bisa diakses siapa saja tanpa login */}
        <Route path="/" element={<HomePage />} />
        <Route path="/items" element={<ItemsPage />} />
        <Route path="/items/:id" element={<ItemDetailPage />} />
        <Route path="/panduan" element={<PanduanPage />} />

        {/* halaman auth khusus user yang belum login */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* halaman yang butuh login terlebih dahulu */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/items/create" element={<CreateItemPage />} />
          <Route path="/items/:id/edit" element={<EditItemPage />} />
          <Route path="/my-claims" element={<MyClaimsPage />} />
          <Route path="/profile" element={<ProfilePage />} />

          {/* halaman khusus role admin */}
          <Route element={<RoleRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/claims" element={<AdminClaimsPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/feedback" element={<AdminFeedbackPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App