import { useEffect, useState } from 'react'
import {
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudLightning,
  Wind,
  Droplets,
  Thermometer,
  RefreshCw,
  MapPin,
} from 'lucide-react'
import Button from '../ui/Button'
import LoadingSpinner from '../ui/LoadingSpinner'

// WMO Weather interpretation codes (http://www.nodc.noaa.gov/archive/arc0021/0002199/1.1/data/0-data/HTML/WMO-CODE/WMO4677.HTM)
const getWeatherInfo = (code) => {
  if (code === 0) {
    return { label: 'Cerah', icon: Sun, color: 'text-amber-500' }
  }
  if ([1, 2].includes(code)) {
    return { label: 'Sebagian Berawan', icon: CloudSun, color: 'text-sky-500' }
  }
  if (code === 3) {
    return { label: 'Berawan', icon: Cloud, color: 'text-gray-500' }
  }
  if ([45, 48].includes(code)) {
    return { label: 'Berkabut', icon: CloudFog, color: 'text-slate-400' }
  }
  if ([51, 53, 55, 56, 57].includes(code)) {
    return { label: 'Gerimis', icon: CloudDrizzle, color: 'text-blue-400' }
  }
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { label: 'Hujan', icon: CloudRain, color: 'text-blue-600' }
  }
  if ([95, 96, 99].includes(code)) {
    return { label: 'Badai Petir', icon: CloudLightning, color: 'text-purple-600' }
  }
  return { label: 'Berawan', icon: Cloud, color: 'text-gray-500' }
}

const WeatherWidget = ({ className = '' }) => {
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchWeather = async () => {
    setLoading(true)
    setError(null)

    try {
      const apiUrl =
        import.meta.env.VITE_WEATHER_API_URL ||
        'https://api.open-meteo.com/v1/forecast?latitude=-3.22&longitude=104.65&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability&timezone=Asia%2FJakarta&forecast_days=1'

      const response = await fetch(apiUrl)

      if (!response.ok) {
        throw new Error(`Gagal memuat cuaca (Status: ${response.status})`)
      }

      const data = await response.json()

      if (!data || !data.current) {
        throw new Error('Data cuaca tidak lengkap.')
      }

      setWeather(data.current)
    } catch (err) {
      setError(err.message || 'Gagal memuat data cuaca.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWeather()
  }, [])

  if (loading) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-sky-50 p-6 ${className}`}
      >
        <LoadingSpinner />
        <span className="ml-3 text-sm text-blue-700">Memuat cuaca kampus...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div
        className={`flex flex-col items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-5 sm:flex-row ${className}`}
      >
        <div className="text-center sm:text-left">
          <p className="text-sm font-semibold text-red-700">Peringatan Cuaca Kampus</p>
          <p className="text-xs text-red-600">{error}</p>
        </div>
        <Button
          variant="outline"
          onClick={fetchWeather}
          className="border-red-300 text-red-700 hover:bg-red-100 text-xs px-3 py-1.5"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Coba Lagi
        </Button>
      </div>
    )
  }

  if (!weather) {
    return (
      <div
        className={`rounded-xl border border-gray-200 bg-gray-50 p-6 text-center text-sm text-gray-500 ${className}`}
      >
        Informasi cuaca saat ini tidak tersedia.
      </div>
    )
  }

  const { label, icon: WeatherIcon, color } = getWeatherInfo(weather.weather_code)

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white shadow-md ${className}`}
    >
      {/* Background Glow */}
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

      <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
        {/* Left Side: Location & Condition */}
        <div>
          <div className="flex items-center gap-1.5 text-blue-100 text-xs font-medium uppercase tracking-wider">
            <MapPin className="h-3.5 w-3.5 text-blue-300" />
            <span>Kampus UNSRI Indralaya</span>
          </div>

          <div className="mt-2 flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md">
              <WeatherIcon className={`h-8 w-8 ${color === 'text-amber-500' ? 'text-amber-300' : 'text-white'}`} />
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {Math.round(weather.temperature_2m)}°C
                </span>
                <span className="text-xs text-blue-200">
                  Terasa {Math.round(weather.apparent_temperature)}°C
                </span>
              </div>
              <p className="text-sm font-medium text-blue-100">{label}</p>
            </div>
          </div>
        </div>

        {/* Right Side: Metrics */}
        <div className="flex flex-wrap items-center gap-4 border-t border-white/15 pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
              <Droplets className="h-4 w-4 text-sky-200" />
            </div>
            <div>
              <p className="text-xs text-blue-200">Kelembaban</p>
              <p className="text-sm font-semibold">{weather.relative_humidity_2m}%</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
              <Wind className="h-4 w-4 text-sky-200" />
            </div>
            <div>
              <p className="text-xs text-blue-200">Kecepatan Angin</p>
              <p className="text-sm font-semibold">{weather.wind_speed_10m} km/jam</p>
            </div>
          </div>

          <button
            onClick={fetchWeather}
            title="Perbarui cuaca"
            className="ml-auto rounded-lg p-2 text-blue-200 hover:bg-white/10 hover:text-white transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default WeatherWidget
