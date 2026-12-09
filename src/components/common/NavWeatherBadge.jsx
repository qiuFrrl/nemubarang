import { useEffect, useState } from 'react'
import {
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudLightning,
} from 'lucide-react'

// pilih ikon cuaca berdasarkan kode cuaca dari Open-Meteo
const getWeatherIcon = (code) => {
  if (code === 0) return Sun
  if ([1, 2].includes(code)) return CloudSun
  if (code === 3) return Cloud
  if ([45, 48].includes(code)) return CloudFog
  if ([51, 53, 55, 56, 57].includes(code)) return CloudDrizzle
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return CloudRain
  if ([95, 96, 99].includes(code)) return CloudLightning
  return Cloud
}

// badge suhu cuaca singkat di navbar untuk wilayah UNSRI Indralaya
const NavWeatherBadge = () => {
  const [weather, setWeather] = useState(null)

  // ambil data suhu terkini dari API Open-Meteo saat komponen dimuat
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const url =
          import.meta.env.VITE_WEATHER_API_URL ||
          'https://api.open-meteo.com/v1/forecast?latitude=-3.22&longitude=104.65&current=temperature_2m,weather_code&timezone=Asia%2FJakarta&forecast_days=1'
        const res = await fetch(url)
        if (!res.ok) return
        const data = await res.json()
        if (data?.current) setWeather(data.current)
      } catch {
        /* silent – badge just won't appear */
      }
    }
    fetchWeather()
  }, [])

  if (!weather) return null

  const Icon = getWeatherIcon(weather.weather_code)

  return (
    <div
      className="ml-2 flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
      title="Cuaca Kampus UNSRI Indralaya"
      aria-label={`Cuaca Indralaya: ${Math.round(weather.temperature_2m)} derajat`}
    >
      <Icon className="h-3.5 w-3.5" />
      <span className="tabular-nums">{Math.round(weather.temperature_2m)}°C</span>
    </div>
  )
}

export default NavWeatherBadge
