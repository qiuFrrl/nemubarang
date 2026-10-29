import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Search, LogOut, LogIn, UserPlus, LayoutDashboard } from 'lucide-react';
import Button from '../ui/Button';

const Navbar = () => {
  const { user, userRole, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Sign-out error:', error.message);
    }
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-blue-600">
          <Search className="h-6 w-6" />
          <span>NemuBarang</span>
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-blue-600 transition-colors"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>

              {userRole === 'admin' && (
                <Link
                  to="/admin"
                  className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Admin
                </Link>
              )}

              <span className="text-xs text-gray-400 hidden sm:inline">
                {user.email}
              </span>

              <Button variant="outline" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Keluar</span>
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="outline">
                  <LogIn className="h-4 w-4" />
                  <span className="hidden sm:inline">Masuk</span>
                </Button>
              </Link>
              <Link to="/register">
                <Button>
                  <UserPlus className="h-4 w-4" />
                  <span className="hidden sm:inline">Daftar</span>
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

