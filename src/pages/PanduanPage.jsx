import { useRef, useState } from 'react'
import {
  BookOpen,
  PlayCircle,
  Volume2,
  VolumeX,
} from 'lucide-react'
import guideVideo from '../assets/videos/WhatsApp Video 2026-12-02 at 23.35.03.mp4'
import guideAudio from '../assets/audio/3_03 PM (mp3cut.net).mp3'
import Button from '../components/ui/Button'

const PanduanPage = () => {
  const videoRef = useRef(null)
  const audioRef = useRef(null)
  const [backsoundEnabled, setBacksoundEnabled] = useState(true)

  const handleVideoPlay = () => {
    if (backsoundEnabled && audioRef.current) {
      audioRef.current.volume = 0.4
      audioRef.current.play().catch(() => {})
    }
  }

  const handleVideoPauseOrEnd = () => {
    if (audioRef.current) {
      audioRef.current.pause()
    }
  }

  const toggleBacksound = () => {
    const next = !backsoundEnabled
    setBacksoundEnabled(next)
    if (!audioRef.current) return
    if (!next) {
      audioRef.current.pause()
    } else if (videoRef.current && !videoRef.current.paused) {
      audioRef.current.volume = 0.4
      audioRef.current.play().catch(() => {})
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-in space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700 mb-3">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Pusat Panduan Mahasiswa UNSRI
          </span>
          <h1 className="text-3xl font-bold text-gray-900">Panduan Penggunaan NemuBarang</h1>
          <p className="mt-2 text-gray-600">
            Tonton video panduan berikut untuk melihat alur pelaporan dan klaim barang di NemuBarang.
          </p>
        </div>
        <Button to="/items" variant="primary" className="w-full sm:w-auto shrink-0">
          Jelajahi Barang
        </Button>
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shrink-0">
              <PlayCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Video Panduan Aplikasi</h2>
              <p className="text-xs text-gray-500">
                Backsound musik akan otomatis diputar saat video dijalankan.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleBacksound}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              backsoundEnabled
                ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            {backsoundEnabled ? (
              <>
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                Backsound: Aktif
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4" aria-hidden="true" />
                Backsound: Mati
              </>
            )}
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-950">
          <video
            ref={videoRef}
            src={guideVideo}
            controls
            muted
            playsInline
            onPlay={handleVideoPlay}
            onPause={handleVideoPauseOrEnd}
            onEnded={handleVideoPauseOrEnd}
            className="w-full max-h-[480px] object-contain mx-auto"
          />
        </div>

        <div className="rounded-xl border border-gray-100 bg-gray-50/80 p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
          <span className="text-xs font-semibold text-gray-700 shrink-0">
            Audio Backsound Video:
          </span>
          <audio
            ref={audioRef}
            src={guideAudio}
            controls
            loop
            className="w-full h-9"
          />
        </div>
      </section>
    </div>
  )
}

export default PanduanPage
