import { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  PlayCircle,
  Volume2,
  VolumeX,
  CheckCircle2,
  ShieldCheck,
  Clock,
  MapPin,
  StickyNote,
  Pencil,
  Trash2,
} from 'lucide-react'
import guideVideo from '../assets/videos/WhatsApp Video 2026-12-02 at 23.35.03.mp4'
import guideAudio from '../assets/audio/3_03 PM (mp3cut.net).mp3'
import campusPhoto from '../assets/images/unsri_landmark_idl.jpg'
import Button from '../components/ui/Button'

// halaman panduan: video tutorial + audio backsound, tata cara, tabel posko, peta, dan catatan DOM
const PanduanPage = () => {
  const videoRef = useRef(null)
  const audioRef = useRef(null)
  const [backsoundEnabled, setBacksoundEnabled] = useState(true)

  // putar backsound audio otomatis saat video diputar
  const handleVideoPlay = () => {
    if (backsoundEnabled && audioRef.current) {
      audioRef.current.volume = 0.4
      audioRef.current.play().catch(() => {})
    }
  }

  // jeda backsound audio saat video dijeda atau selesai
  const handleVideoPauseOrEnd = () => {
    if (audioRef.current) {
      audioRef.current.pause()
    }
  }

  // tombol untuk nyalakan atau matikan musik backsound video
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

  // muat catatan pengingat dari localStorage lalu tampilkan lewat DOM langsung
  useEffect(() => {
    const savedNote = localStorage.getItem('nemubarang_personal_note')
    const noteTextEl = document.getElementById('dom-note-text')
    const noteBoxEl = document.getElementById('dom-note-box')
    if (savedNote && noteTextEl && noteBoxEl) {
      noteTextEl.textContent = savedNote
      noteBoxEl.style.borderColor = '#93c5fd'
      noteBoxEl.style.backgroundColor = '#eff6ff'
    }
  }, [])

  // minta input catatan pakai prompt(), validasi pakai alert(), lalu ubah teks lewat DOM
  const handleWriteNote = () => {
    const currentText = localStorage.getItem('nemubarang_personal_note') || ''
    const input = window.prompt(
      'Masukkan catatan pengingat pribadi (misal: Ambil KPM di Posko Gerbang Utama jam 13.00):',
      currentText
    )
    if (input === null) return

    const trimmed = input.trim()
    if (!trimmed) {
      window.alert('Catatan tidak boleh kosong!')
      return
    }

    localStorage.setItem('nemubarang_personal_note', trimmed)
    const noteTextEl = document.getElementById('dom-note-text')
    const noteBoxEl = document.getElementById('dom-note-box')
    if (noteTextEl && noteBoxEl) {
      noteTextEl.textContent = trimmed
      noteBoxEl.style.borderColor = '#93c5fd'
      noteBoxEl.style.backgroundColor = '#eff6ff'
    }
    window.alert('Catatan pengingat berhasil disimpan!')
  }

  // hapus catatan setelah dikonfirmasi pakai confirm() lalu reset teks lewat DOM
  const handleDeleteNote = () => {
    const saved = localStorage.getItem('nemubarang_personal_note')
    if (!saved) {
      window.alert('Belum ada catatan pengingat yang tersimpan.')
      return
    }

    const confirmed = window.confirm('Yakin ingin menghapus catatan pengingat ini?')
    if (!confirmed) return

    localStorage.removeItem('nemubarang_personal_note')
    const noteTextEl = document.getElementById('dom-note-text')
    const noteBoxEl = document.getElementById('dom-note-box')
    if (noteTextEl && noteBoxEl) {
      noteTextEl.textContent = 'Belum ada catatan. Klik "Tulis Catatan" untuk menyimpan pengingat pribadi di browser.'
      noteBoxEl.style.borderColor = '#e5e7eb'
      noteBoxEl.style.backgroundColor = '#f9fafb'
    }
    window.alert('Catatan pengingat berhasil dihapus.')
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-in space-y-8">
      {/* bagian header halaman panduan */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700 mb-3">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Pusat Panduan Mahasiswa UNSRI
          </span>
          <h1 className="text-3xl font-bold text-gray-900">Panduan Penggunaan NemuBarang</h1>
          <p className="mt-2 text-gray-600">
            Tonton video panduan berikut untuk melihat alur pelaporan dan klaim barang di NemuBarang.
            Tonton video panduan dan ikuti tata cara pelaporan serta pengambilan barang di Posko Satpam UNSRI.
          </p>
        </div>
        <Button to="/items" variant="primary" className="w-full sm:w-auto shrink-0">
          Jelajahi Barang
        </Button>
      </div>

      {/* bagian pemutar video panduan dan audio backsound */}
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

      {/* bagian daftar langkah klaim (ol) dan syarat serah terima (ul) */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-blue-600" aria-hidden="true" />
            Langkah Klaim Barang Temuan
          </h2>
          <ol className="list-decimal list-inside space-y-2.5 text-sm text-gray-700 leading-relaxed">
            <li>Daftar akun dan unggah foto KPM/KTP satu kali saat registrasi.</li>
            <li>Cari barang milikmu di halaman Daftar Barang menggunakan kata kunci atau filter kategori.</li>
            <li>Buka detail barang dan jawab pertanyaan verifikasi kepemilikan dengan jelas.</li>
            <li>Tunggu admin memverifikasi kecocokan jawaban serta identitas akunmu.</li>
            <li>Jika disetujui, bawa KPM/KTP asli dan tunjukkan kode tiket di Posko Satpam UNSRI.</li>
          </ol>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            Syarat & Ketentuan Serah Terima
          </h2>
          <ul className="list-disc list-inside space-y-2.5 text-sm text-gray-700 leading-relaxed">
            <li>Wajib membawa kartu identitas asli (KPM UNSRI atau KTP) saat pengambilan.</li>
            <li>Menunjukkan kode tiket klaim berstatus Disetujui di halaman Klaim Saya.</li>
            <li>Pengambilan barang hanya dilakukan di Posko Satpam resmi pada jam operasional.</li>
            <li>Barang elektronik/berharga akan dicocokkan ciri khususnya oleh petugas posko.</li>
          </ul>
        </section>
      </div>

      {/* bagian tabel jadwal posko satpam dan kotak info float gambar */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="text-lg font-bold text-gray-900">Jadwal & Lokasi Posko Satpam UNSRI</h2>
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs font-semibold uppercase text-gray-600 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Kampus</th>
                <th className="px-4 py-3">Titik Posko</th>
                <th className="px-4 py-3">Jam Operasional</th>
                <th className="px-4 py-3">Layanan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              <tr className="hover:bg-gray-50/60">
                <td className="px-4 py-3 font-semibold text-gray-900">UNSRI Indralaya</td>
                <td className="px-4 py-3">Posko Satpam </td>
                <td className="px-4 py-3">Senin – Jumat, 08:00 – 16:00 WIB</td>
                <td className="px-4 py-3">Penitipan & Serah Terima</td>
              </tr>
              <tr className="hover:bg-gray-50/60">
                <td className="px-4 py-3 font-semibold text-gray-900">UNSRI Bukit Besar</td>
                <td className="px-4 py-3">Posko Satpam </td>
                <td className="px-4 py-3">Senin – Jumat, 08:00 – 16:00 WIB</td>
                <td className="px-4 py-3">Penitipan & Serah Terima</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div id="posko-info-box" className="text-sm text-gray-700">
          <img
            src={campusPhoto}
            alt="Kampus UNSRI Indralaya"
            className="posko-float-img"
          />
          <p className="leading-relaxed">
            Seluruh barang temuan yang dilaporkan melalui NemuBarang direkomendasikan untuk dititipkan ke Posko Satpam resmi kampus agar keamanan barang terjaga hingga pemilik sah melakukan verifikasi dan pengambilan fisik di lokasi.
          </p>
          <div className="posko-clearfix" />
        </div>
      </section>

      {/* bagian peta lokasi kampus UNSRI Indralaya pakai iframe */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="text-lg font-bold text-gray-900">Peta Lokasi Kampus UNSRI Indralaya</h2>
        </div>
        <div className="overflow-hidden rounded-xl border border-gray-200">
          <iframe
            id="panduan-map-frame"
            title="Peta Lokasi Universitas Sriwijaya Indralaya"
            src="https://www.google.com/maps?q=Universitas+Sriwijaya+Indralaya&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

      {/* bagian catatan pengingat pribadi pakai prompt/confirm/alert dan manipulasi DOM */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <StickyNote className="h-5 w-5 text-amber-500" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold text-gray-900">Catatan Pengingat Pribadi</h2>
              <p className="text-xs text-gray-500">
                Simpan pengingat jadwal pengambilan barang atau ciri barang yang sedang dicari.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleWriteNote}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 active:scale-95 transition-all cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Tulis Catatan
            </button>
            <button
              type="button"
              onClick={handleDeleteNote}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 active:scale-95 transition-all cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Hapus
            </button>
          </div>
        </div>

        <div
          id="dom-note-box"
          className="rounded-xl border border-gray-200 bg-gray-50 p-4 transition-colors"
        >
          <p id="dom-note-text" className="text-sm text-gray-700 leading-relaxed">
            Belum ada catatan. Klik &quot;Tulis Catatan&quot; untuk menyimpan pengingat pribadi di browser.
          </p>
        </div>
      </section>
    </div>
  )
}

export default PanduanPage
