import React from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'

// penangkap error React supaya halaman tidak langsung blank putih kalau ada bug render
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an unhandled error:', error, errorInfo)
  }

  // muat ulang halaman saat user klik tombol Coba Lagi / Muat Ulang
  handleReload = () => {
    this.setState({ hasError: false, error: null })
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[70vh] items-center justify-center px-4 py-16 animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-6 sm:p-8 text-center shadow-xl shadow-red-500/5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 shadow-sm mb-4">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <h1 className="text-xl font-bold text-gray-900">Terjadi Kendala Memuat Halaman</h1>
            <p className="mt-2 text-sm text-gray-600 leading-relaxed">
              Sistem mendeteksi kendala saat menampilkan konten. Silakan muat ulang halaman atau kembali ke beranda.
            </p>
            {this.state.error?.message && (
              <div className="mt-4 rounded-xl bg-gray-50 border border-gray-100 p-3 text-left">
                <p className="font-mono text-xs text-gray-500 break-words">
                  {this.state.error.message}
                </p>
              </div>
            )}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 active:scale-95 transition-all"
              >
                <RefreshCw className="h-4 w-4" />
                Muat Ulang
              </button>
              <a
                href="/"
                className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-xs hover:bg-gray-50 active:scale-95 transition-all"
              >
                <Home className="h-4 w-4 text-gray-500" />
                Ke Beranda
              </a>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
