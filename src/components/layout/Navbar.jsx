import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Search, LogOut, LogIn, UserPlus, LayoutDashboard, Package, ClipboardList, Menu, X, UserCircle } from 'lucide-react'
import Button from '../ui/Button'
import { useState } from 'react'

const Navbar = () => {
  const { user, userRole, signOut } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/')
    } catch (error) {
      console.error('Sign-out error:', error.message)
    }
  }

  const closeMobileMenu = () => setMobileMenuOpen(false)

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-1.5 text-sm transition-colors ${
      isActive ? 'text-blue-600 font-semibold' : 'text-gray-600 hover:text-blue-600'
    }`

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-blue-600">
          <Search className="h-6 w-6" />
          <span>NemuBarang</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden items-center gap-4 md:flex">
          <NavLink to="/items" className={navLinkClass}>
            <Package className="h-4 w-4" />
            Barang
          </NavLink>

          {user ? (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </NavLink>

              <NavLink to="/my-claims" className={navLinkClass}>
                <ClipboardList className="h-4 w-4" />
                Klaim Saya
              </NavLink>

              {userRole === 'admin' && (
                <NavLink to="/admin" className={navLinkClass}>
                  Admin
                </NavLink>
              )}

              <NavLink to="/profile" className={navLinkClass}>
                <UserCircle className="h-4 w-4" />
                Profil
              </NavLink>

              <span className="text-xs text-gray-400">{user.email}</span>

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
                  Masuk
                </Button>
              </Link>
              <Link to="/register">
                <Button>
                  <UserPlus className="h-4 w-4" />
                  Daftar
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden rounded-lg p-2 text-gray-600 hover:bg-gray-100"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-gray-200 bg-white px-4 pb-4 pt-2 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/items" className={navLinkClass} onClick={closeMobileMenu}>
              <Package className="h-4 w-4" />
              Barang
            </NavLink>

            {user ? (
              <>
                <NavLink to="/dashboard" className={navLinkClass} onClick={closeMobileMenu}>
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </NavLink>

                <NavLink to="/my-claims" className={navLinkClass} onClick={closeMobileMenu}>
                  <ClipboardList className="h-4 w-4" />
                  Klaim Saya
                </NavLink>

                {userRole === 'admin' && (
                  <NavLink to="/admin" className={navLinkClass} onClick={closeMobileMenu}>
                    Admin
                  </NavLink>
                )}

                <NavLink to="/profile" className={navLinkClass} onClick={closeMobileMenu}>
                  <UserCircle className="h-4 w-4" />
                  Profil
                </NavLink>

                <span className="text-xs text-gray-400">{user.email}</span>

                <Button variant="outline" onClick={() => { handleSignOut(); closeMobileMenu() }}>
                  <LogOut className="h-4 w-4" />
                  Keluar
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={closeMobileMenu}>
                  <Button variant="outline" className="w-full">
                    <LogIn className="h-4 w-4" />
                    Masuk
                  </Button>
                </Link>
                <Link to="/register" onClick={closeMobileMenu}>
                  <Button className="w-full">
                    <UserPlus className="h-4 w-4" />
                    Daftar
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
