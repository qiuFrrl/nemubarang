import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  Search,
  Home,
  LogOut,
  LogIn,
  UserPlus,
  LayoutDashboard,
  Package,
  ClipboardList,
  Menu,
  X,
  UserCircle,
  Shield,
} from 'lucide-react'
import Button from '../ui/Button'
import NavWeatherBadge from '../common/NavWeatherBadge'
import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'

const SCROLL_THRESHOLD = 60

const Navbar = () => {
  const { user, profile, userRole, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const navRef = useRef(null)

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuExpanded, setIsMenuExpanded] = useState(false)

  // ── Scroll detection ───────────────────────────────────────
  useEffect(() => {
    let ticking = false
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrolled = window.scrollY > SCROLL_THRESHOLD
          setIsScrolled(scrolled)
          if (!scrolled) setIsMenuExpanded(false)
          ticking = false
        })
        ticking = true
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // ── Click-outside & Escape ─────────────────────────────────
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setIsMenuExpanded(false)
        setMobileMenuOpen(false)
      }
    }
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setIsMenuExpanded(false)
        setMobileMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKey)
    }
  }, [])

  // ── Handlers ───────────────────────────────────────────────
  const handleSignOut = async () => {
    try {
      await signOut()
      setIsMenuExpanded(false)
      setMobileMenuOpen(false)
      navigate('/')
    } catch (err) {
      console.error('Sign-out error:', err.message)
    }
  }

  const closeMenus = useCallback(() => {
    setIsMenuExpanded(false)
    setMobileMenuOpen(false)
  }, [])

  const handleHomeClick = useCallback(
    (e) => {
      closeMenus()
      if (location.pathname === '/') {
        e.preventDefault()
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    [location.pathname, closeMenus]
  )

  const handleLogoClick = () => {
    if (isScrolled) {
      setIsMenuExpanded((p) => !p)
    } else {
      if (location.pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        navigate('/')
      }
    }
  }

  // ── Shared nav-link class helper ───────────────────────────
  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors duration-200 shrink-0 whitespace-nowrap ${
      isActive
        ? 'text-blue-700 bg-blue-50 font-semibold'
        : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
    }`

  // ── Shared nav links content ───────────────────────────────
  const NavLinks = ({ onClick }) => (
    <>
      <NavLink to="/" onClick={handleHomeClick} className={navLinkClass}>
        <Home className="h-4 w-4" />
        Home
      </NavLink>

      <NavLink to="/items" onClick={onClick} className={navLinkClass}>
        <Package className="h-4 w-4" />
        Barang
      </NavLink>

      {user ? (
        <>
          <NavLink to="/dashboard" onClick={onClick} className={navLinkClass}>
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </NavLink>

          <NavLink to="/my-claims" onClick={onClick} className={navLinkClass}>
            <ClipboardList className="h-4 w-4" />
            Klaim Saya
          </NavLink>

          {userRole === 'admin' && (
            <NavLink to="/admin" onClick={onClick} className={navLinkClass}>
              <Shield className="h-4 w-4" />
              Admin
            </NavLink>
          )}

          <div className="mx-1 h-5 w-px bg-gray-200 shrink-0" />

          <NavLink to="/profile" onClick={onClick} className={navLinkClass}>
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white shrink-0">
              {(profile?.full_name || user.email)?.[0]?.toUpperCase() || 'U'}
            </div>
            <span className="max-w-[90px] truncate">{profile?.full_name || 'Profil'}</span>
          </NavLink>

          <Button
            variant="outline"
            onClick={() => { handleSignOut(); onClick?.() }}
            className="ml-1 !px-2.5 !py-1.5 text-xs shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </Button>
        </>
      ) : (
        <>
          <div className="mx-1 h-5 w-px bg-gray-200 shrink-0" />
          <Button to="/login" onClick={onClick} variant="primary" className="!px-3.5 !py-1.5 text-xs shrink-0">
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            Masuk
          </Button>
          <Button to="/register" onClick={onClick} variant="orange" className="!px-3.5 !py-1.5 text-xs shrink-0">
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            Daftar
          </Button>
        </>
      )}
    </>
  )

  // ── Framer Motion variants ─────────────────────────────────
  const springTransition = { type: 'spring', stiffness: 400, damping: 30, mass: 0.8 }
  const easeTransition = { duration: 0.35, ease: [0.4, 0, 0.2, 1] }

  // Whether the desktop links should be visible
  const showDesktopLinks = !isScrolled || isMenuExpanded

  return (
    <header ref={navRef} className="sticky top-0 z-50 w-full">
      {/* ── Main navbar bar ─────────────────────────────────── */}
      <motion.div
        layout
        transition={springTransition}
        className="border-b border-gray-200/60 bg-white/70 backdrop-blur-xl backdrop-saturate-150"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          {/* ── Logo ──────────────────────────────────────── */}
          <button
            type="button"
            onClick={handleLogoClick}
            className="flex items-center gap-2.5 shrink-0 group"
            aria-label={isScrolled ? (isMenuExpanded ? 'Tutup menu' : 'Buka menu') : 'NemuBarang Home'}
          >
            <motion.div
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              transition={springTransition}
            >
              <Search className="h-4 w-4" />
            </motion.div>

            {/* Text "NemuBarang" - collapses smoothly when scrolled */}
            <AnimatePresence mode="wait">
              {!isScrolled && (
                <motion.span
                  key="brand-text"
                  className="text-xl font-bold text-blue-700 whitespace-nowrap origin-left"
                  initial={{ opacity: 0, width: 0, x: -8 }}
                  animate={{ opacity: 1, width: 'auto', x: 0 }}
                  exit={{ opacity: 0, width: 0, x: -8 }}
                  transition={easeTransition}
                >
                  NemuBarang
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* ── Weather badge (compact) ───────────────────── */}
          <AnimatePresence>
            {!isScrolled && (
              <motion.div
                key="weather-badge"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={easeTransition}
                className="hidden md:block overflow-hidden"
              >
                <NavWeatherBadge />
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Desktop nav links ─────────────────────────── */}
          <div className="hidden md:flex flex-1 justify-end">
            <AnimatePresence mode="wait">
              {showDesktopLinks && (
                <motion.nav
                  key="desktop-links"
                  className="flex items-center gap-1 overflow-hidden"
                  initial={{ opacity: 0, width: 0, x: -40 }}
                  animate={{ opacity: 1, width: 'auto', x: 0 }}
                  exit={{ opacity: 0, width: 0, x: -40 }}
                  transition={{ ...springTransition, stiffness: 300, damping: 28 }}
                >
                  <NavLinks onClick={closeMenus} />
                </motion.nav>
              )}
            </AnimatePresence>
          </div>

          {/* ── Mobile hamburger ──────────────────────────── */}
          <div className="flex md:hidden flex-1 justify-end">
            <AnimatePresence mode="wait">
              {!isScrolled ? (
                <motion.button
                  key="hamburger"
                  className="rounded-xl p-2 text-gray-600 hover:bg-gray-100 transition-colors"
                  onClick={() => setMobileMenuOpen((p) => !p)}
                  aria-label="Toggle menu"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={easeTransition}
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </motion.button>
              ) : (
                // On mobile when scrolled, the logo click also toggles
                <AnimatePresence>
                  {isMenuExpanded && (
                    <motion.button
                      key="close-expanded"
                      className="rounded-xl p-2 text-gray-600 hover:bg-gray-100"
                      onClick={() => setIsMenuExpanded(false)}
                      initial={{ opacity: 0, rotate: -90 }}
                      animate={{ opacity: 1, rotate: 0 }}
                      exit={{ opacity: 0, rotate: 90 }}
                      transition={easeTransition}
                    >
                      <X className="h-5 w-5" />
                    </motion.button>
                  )}
                </AnimatePresence>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* ── Mobile dropdown menu (top of page) ──────────── */}
      <AnimatePresence>
        {!isScrolled && mobileMenuOpen && (
          <motion.div
            key="mobile-menu"
            className="border-t border-gray-100 bg-white/95 backdrop-blur-xl px-4 pb-4 pt-2 md:hidden"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={easeTransition}
          >
            <div className="flex flex-col gap-1">
              <NavLink to="/" className={navLinkClass} onClick={handleHomeClick}>
                <Home className="h-4 w-4" />
                Home
              </NavLink>

              <NavLink to="/items" className={navLinkClass} onClick={closeMenus}>
                <Package className="h-4 w-4" />
                Barang
              </NavLink>

              {user ? (
                <>
                  <NavLink to="/dashboard" className={navLinkClass} onClick={closeMenus}>
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </NavLink>
                  <NavLink to="/my-claims" className={navLinkClass} onClick={closeMenus}>
                    <ClipboardList className="h-4 w-4" />
                    Klaim Saya
                  </NavLink>
                  {userRole === 'admin' && (
                    <NavLink to="/admin" className={navLinkClass} onClick={closeMenus}>
                      <Shield className="h-4 w-4" />
                      Admin
                    </NavLink>
                  )}
                  <NavLink to="/profile" className={navLinkClass} onClick={closeMenus}>
                    <UserCircle className="h-4 w-4" />
                    Profil
                  </NavLink>

                  <div className="my-2 border-t border-gray-100" />

                  <div className="flex items-center gap-2 px-3 py-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                      {(profile?.full_name || user.email)?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{profile?.full_name || 'User'}</p>
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full mt-1" onClick={handleSignOut}>
                    <LogOut className="h-4 w-4" />
                    Keluar
                  </Button>
                </>
              ) : (
                <>
                  <div className="my-2 border-t border-gray-100" />
                  <Button to="/login" onClick={closeMenus} variant="primary" className="w-full">
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    Masuk
                  </Button>
                  <Button to="/register" onClick={closeMenus} variant="orange" className="w-full mt-1">
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    Daftar
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Mobile expanded menu (when scrolled & logo clicked) ── */}
      <AnimatePresence>
        {isScrolled && isMenuExpanded && (
          <motion.div
            key="mobile-scroll-menu"
            className="md:hidden border-t border-gray-100 bg-white/95 backdrop-blur-xl px-4 pb-4 pt-2"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={easeTransition}
          >
            <div className="flex flex-col gap-1">
              <NavLink to="/" className={navLinkClass} onClick={handleHomeClick}>
                <Home className="h-4 w-4" />
                Home
              </NavLink>
              <NavLink to="/items" className={navLinkClass} onClick={closeMenus}>
                <Package className="h-4 w-4" />
                Barang
              </NavLink>

              {user ? (
                <>
                  <NavLink to="/dashboard" className={navLinkClass} onClick={closeMenus}>
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </NavLink>
                  <NavLink to="/my-claims" className={navLinkClass} onClick={closeMenus}>
                    <ClipboardList className="h-4 w-4" />
                    Klaim Saya
                  </NavLink>
                  {userRole === 'admin' && (
                    <NavLink to="/admin" className={navLinkClass} onClick={closeMenus}>
                      <Shield className="h-4 w-4" />
                      Admin
                    </NavLink>
                  )}
                  <NavLink to="/profile" className={navLinkClass} onClick={closeMenus}>
                    <UserCircle className="h-4 w-4" />
                    Profil
                  </NavLink>
                  <div className="my-2 border-t border-gray-100" />
                  <Button variant="outline" className="w-full" onClick={handleSignOut}>
                    <LogOut className="h-4 w-4" />
                    Keluar
                  </Button>
                </>
              ) : (
                <>
                  <div className="my-2 border-t border-gray-100" />
                  <Button to="/login" onClick={closeMenus} variant="primary" className="w-full">
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    Masuk
                  </Button>
                  <Button to="/register" onClick={closeMenus} variant="orange" className="w-full mt-1">
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    Daftar
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
