import { useEffect, useRef, useState } from 'react'
import { Camera, ImagePlus, SwitchCamera, Trash2, UploadCloud, X } from 'lucide-react'

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp']
const MAX_FILE_SIZE = 5 * 1024 * 1024
const SKIP_COMPRESS_SIZE = 1.5 * 1024 * 1024
const MAX_HD_DIMENSION = 1920

// komponen upload foto + kamera langsung + kompresi HD otomatis
const PhotoUploadField = ({
  previewUrl,
  onSelectFile,
  onRemove,
  error,
  onError,
  previewAlt = 'Preview Foto',
  previewVariant = 'cover',
  isExisting = false,
}) => {
  const fileInputRef = useRef(null)
  const cameraFallbackRef = useRef(null)
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const [cameraOpen, setCameraOpen] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [facingMode, setFacingMode] = useState('environment')
  const [cameraReady, setCameraReady] = useState(false)

  // matikan aliran kamera biar lampu webcam/kamera HP tidak nyala terus
  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    setCameraReady(false)
  }

  // nyalakan kamera saat modal kamera dibuka
  useEffect(() => {
    return () => stopCameraStream()
  }, [])

  // nyalakan kamera saat modal kamera dibuka
  useEffect(() => {
    if (!cameraOpen) return

    let cancelled = false
    const startCamera = async () => {
      setCameraError('')
      setCameraReady(false)
      stopCameraStream()

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Perangkat atau browser ini tidak mendukung akses kamera langsung.')
        return
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: false,
        })

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.onloadedmetadata = () => {
            if (!cancelled) setCameraReady(true)
          }
        }
      } catch {
        if (!cancelled) {
          setCameraError('Tidak dapat mengakses kamera. Pastikan izin kamera telah diaktifkan.')
        }
      }
    }

    startCamera()

    return () => {
      cancelled = true
      stopCameraStream()
    }
  }, [cameraOpen, facingMode])

  // nyalakan kamera saat modal kamera dibuka
  useEffect(() => {
    if (!cameraOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setCameraOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [cameraOpen])

  // kecilkan dan kompres foto pakai canvas supaya tetap HD tapi ukuran di bawah 5MB
  const compressToHD = (img, originalFile, quality) =>
    new Promise((resolve) => {
      let width = img.naturalWidth || img.width
      let height = img.naturalHeight || img.height

      if (width > MAX_HD_DIMENSION || height > MAX_HD_DIMENSION) {
        if (width >= height) {
          height = Math.round((height * MAX_HD_DIMENSION) / width)
          width = MAX_HD_DIMENSION
        } else {
          width = Math.round((width * MAX_HD_DIMENSION) / height)
          height = MAX_HD_DIMENSION
        }
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(originalFile)
        return
      }

      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, width, height)

      const baseName = originalFile.name.replace(/\.[^/.]+$/, '')
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(originalFile)
            return
          }
          resolve(
            new File([blob], `${baseName}.jpg`, {
              type: 'image/jpeg',
            })
          )
        },
        'image/jpeg',
        quality
      )
    })

  // cek tipe file (hanya jpg/png/webp), cek apakah benar gambar, lalu kompres jika perlu
  const validateAndSelectFile = (file) => {
    if (!file) return

    const ext = file.name.split('.').pop()?.toLowerCase() || ''
    if (!ALLOWED_MIME_TYPES.includes(file.type) || !ALLOWED_EXTENSIONS.includes(ext)) {
      onError?.('Format file tidak didukung. Hanya menerima foto (JPG, JPEG, PNG, atau WEBP).')
      return
    }

    const testUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = async () => {
      URL.revokeObjectURL(testUrl)
      const width = img.naturalWidth || img.width
      const height = img.naturalHeight || img.height

      let finalFile = file
      if (file.size > SKIP_COMPRESS_SIZE || width > MAX_HD_DIMENSION || height > MAX_HD_DIMENSION) {
        finalFile = await compressToHD(img, file, 0.88)
        if (finalFile.size > MAX_FILE_SIZE) {
          finalFile = await compressToHD(img, file, 0.78)
        }
        if (finalFile.size > file.size && file.size <= MAX_FILE_SIZE) {
          finalFile = file
        }
      }

      if (finalFile.size > MAX_FILE_SIZE) {
        onError?.('Ukuran foto tetap melebihi 5MB setelah kompresi HD. Gunakan foto dengan ukuran lebih kecil.')
        return
      }

      onError?.('')
      onSelectFile(finalFile)
    }
    img.onerror = () => {
      URL.revokeObjectURL(testUrl)
      onError?.('File tidak dapat dibaca sebagai foto yang valid. Pastikan bukan file dokumen yang diubah namanya.')
    }
    img.src = testUrl
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) validateAndSelectFile(file)
  }

  // buka modal kamera atau pakai input kamera bawaan HP kalau browser tidak mendukung
  const handleOpenCamera = () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      cameraFallbackRef.current?.click()
      return
    }
    setCameraOpen(true)
  }

  // ambil foto dari tampilan video kamera ke canvas lalu jadikan file jpg
  const handleCapturePhoto = () => {
    const video = videoRef.current
    if (!video || !cameraReady) return

    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth || 1280
    canvas.height = video.videoHeight || 720
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setCameraError('Gagal mengambil gambar dari kamera.')
          return
        }
        const capturedFile = new File([blob], `kamera-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        })
        setCameraOpen(false)
        validateAndSelectFile(capturedFile)
      },
      'image/jpeg',
      0.9
    )
  }

  return (
    <div className="space-y-2">
      {previewUrl ? (
        <div
          className={`relative overflow-hidden rounded-2xl border border-gray-200 shadow-xs ${
            previewVariant === 'contain' ? 'bg-gray-50 p-2' : 'bg-white'
          }`}
        >
          <img
            src={previewUrl}
            alt={previewAlt}
            className={
              previewVariant === 'contain'
                ? 'h-40 w-full rounded-xl object-contain bg-white'
                : 'h-48 w-full object-cover'
            }
          />
          <button
            type="button"
            onClick={onRemove}
            className={`absolute right-2.5 top-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-white shadow-md transition-all active:scale-95 cursor-pointer ${
              isExisting
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-black/65 hover:bg-black/85'
            }`}
            aria-label="Hapus foto"
          >
            {isExisting ? (
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <X className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50/60 p-4 sm:p-5 text-center transition-colors hover:border-blue-400 hover:bg-blue-50/20">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-gray-200 shadow-2xs mb-2.5">
            {previewVariant === 'contain' ? (
              <UploadCloud className="h-5 w-5 text-blue-600" aria-hidden="true" />
            ) : (
              <ImagePlus className="h-5 w-5 text-blue-600" aria-hidden="true" />
            )}
          </div>
          <p className="text-xs font-semibold text-gray-700">
            Pilih foto dari galeri atau jepret langsung
          </p>
          <p className="text-[11px] text-gray-500 mt-0.5 mb-4">
            Hanya format foto: JPG, JPEG, PNG, atau WEBP (Maks. 5MB)
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 shadow-2xs hover:bg-gray-50 hover:border-gray-300 active:scale-95 transition-all cursor-pointer"
            >
              <ImagePlus className="h-4 w-4 text-blue-600" aria-hidden="true" />
              Pilih Galeri / File
            </button>
            <button
              type="button"
              onClick={handleOpenCamera}
              className="flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 active:scale-95 transition-all cursor-pointer"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              Jepret Kamera
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/jpg,.jpg,.jpeg,.png,.webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <input
            ref={cameraFallbackRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/jpg,.jpg,.jpeg,.png,.webp"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      )}

      {error && (
        <p className="text-xs text-red-600 font-medium" role="alert">
          {error}
        </p>
      )}

      {cameraOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-fade-in"
          onClick={() => setCameraOpen(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-100 animate-scale-up"
            role="dialog"
            aria-modal="true"
            aria-label="Kamera Langsung"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <div className="flex items-center gap-2">
                <Camera className="h-4 w-4 text-blue-600" aria-hidden="true" />
                <h3 className="text-sm font-bold text-gray-900">Ambil Foto Kamera</h3>
              </div>
              <button
                type="button"
                onClick={() => setCameraOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
                aria-label="Tutup kamera"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative bg-gray-950 aspect-[4/3] flex items-center justify-center overflow-hidden">
              {cameraError ? (
                <div className="p-6 text-center space-y-3">
                  <p className="text-sm text-red-300">{cameraError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCameraOpen(false)
                      cameraFallbackRef.current?.click()
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    Buka Kamera Perangkat
                  </button>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            {!cameraError && (
              <div className="flex items-center justify-between gap-3 px-4 py-3.5 bg-gray-50 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() =>
                    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
                  }
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 active:scale-95 transition-all cursor-pointer"
                >
                  <SwitchCamera className="h-4 w-4 text-gray-600" aria-hidden="true" />
                  Putar
                </button>
                <button
                  type="button"
                  onClick={handleCapturePhoto}
                  disabled={!cameraReady}
                  className="flex flex-1 min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  {cameraReady ? 'Cekrek / Ambil Foto' : 'Menyiapkan Kamera...'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default PhotoUploadField
