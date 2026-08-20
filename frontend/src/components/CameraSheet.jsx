import { useEffect, useRef, useState } from 'react'

/**
 * Jendela kamera. Memakai getUserMedia dengan kamera belakang bila ada
 * (facingMode 'environment' — di ponsel itu kamera utama).
 *
 * Catatan: browser hanya mengizinkan kamera pada halaman https atau localhost.
 */
export default function CameraSheet({ onTutup, onAmbil }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [galat, setGalat] = useState(null)

  useEffect(() => {
    let batal = false

    async function nyalakan() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
          audio: false,
        })
        if (batal) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) videoRef.current.srcObject = stream
      } catch (e) {
        setGalat(
          e?.name === 'NotAllowedError'
            ? 'Izin kamera ditolak. Aktifkan lewat ikon gembok di bilah alamat browser.'
            : 'Kamera tidak dapat diakses. Pastikan halaman dibuka lewat localhost atau https.',
        )
      }
    }

    nyalakan()
    return () => {
      batal = true
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  // Tutup dengan tombol Escape
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onTutup()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onTutup])

  function jepret() {
    const video = videoRef.current
    if (!video) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        const stempel = new Date().toISOString().slice(11, 19).replace(/:/g, '')
        onAmbil(new File([blob], `kamera-${stempel}.jpg`, { type: 'image/jpeg' }))
        onTutup()
      },
      'image/jpeg',
      0.92,
    )
  }

  return (
    <div className="camera-sheet" role="dialog" aria-modal="true" aria-label="Ambil foto">
      <div className="camera-box">
        {galat ? (
          <p className="camera-error">{galat}</p>
        ) : (
          <video ref={videoRef} autoPlay playsInline muted />
        )}
        <div className="camera-actions">
          <button className="btn" type="button" onClick={onTutup}>
            Batal
          </button>
          <button className="btn btn-primary" type="button" onClick={jepret} disabled={!!galat}>
            Ambil foto
          </button>
        </div>
      </div>
    </div>
  )
}
