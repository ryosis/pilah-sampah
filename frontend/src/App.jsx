import { useEffect, useMemo, useRef, useState } from 'react'
import { ambilPanduan, cekStatus, kirimGambar } from './api'
import Intake from './components/Intake'
import CameraSheet from './components/CameraSheet'
import ResultCard from './components/ResultCard'
import Ledger from './components/Ledger'
import Reference from './components/Reference'
import { IkonGelap, IkonKosong, IkonTerang } from './components/Icons'

function Wordmark() {
  return (
    <span className="wordmark">
      <svg className="wordmark-glyph" width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="6" fill="var(--ink)" />
        <rect x="6" y="9" width="20" height="4" fill="var(--signal)" />
        <rect x="6" y="15" width="13" height="4" fill="var(--m-glass)" />
        <rect x="6" y="21" width="8" height="4" fill="var(--m-paper)" />
      </svg>
      <span className="wordmark-text">
        <span className="wordmark-name">Pilah</span>
        <span className="wordmark-sub">pemilah sampah dari foto</span>
      </span>
    </span>
  )
}

export default function App() {
  const [tema, setTema] = useState(
    () =>
      (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang'),
  )
  const [status, setStatus] = useState(null)
  const [statusGalat, setStatusGalat] = useState(null)
  const [panduan, setPanduan] = useState(null)

  const [antrean, setAntrean] = useState([])
  const [hasil, setHasil] = useState([])
  const [riwayat, setRiwayat] = useState([])
  const [sedangProses, setSedangProses] = useState(false)
  const [galat, setGalat] = useState(null)
  const [kameraTerbuka, setKameraTerbuka] = useState(false)

  const urlPratinjau = useRef([])

  useEffect(() => {
    document.documentElement.dataset.tema = tema
  }, [tema])

  useEffect(() => {
    cekStatus()
      .then((s) => {
        setStatus(s)
        return ambilPanduan()
      })
      .then(setPanduan)
      .catch((e) => setStatusGalat(e.message))
  }, [])

  // Bersihkan URL objek saat komponen dilepas agar tidak bocor memori
  useEffect(() => () => urlPratinjau.current.forEach(URL.revokeObjectURL), [])

  const akurasi = useMemo(() => {
    const a = status?.model?.akurasi_test
    return typeof a === 'number' ? `${(a * 100).toFixed(1)}%` : null
  }, [status])

  async function periksa() {
    if (antrean.length === 0) return
    setSedangProses(true)
    setGalat(null)
    try {
      const pratinjau = antrean.map((f) => {
        const url = URL.createObjectURL(f)
        urlPratinjau.current.push(url)
        return url
      })

      const respons = await kirimGambar(antrean)
      const dengGambar = respons.hasil.map((h, i) => ({ ...h, pratinjau: pratinjau[i] }))
      setHasil(dengGambar)

      const baru = dengGambar
        .filter((h) => h.ok)
        .map((h, i) => ({
          id: `${Date.now()}-${i}`,
          nama: h.nama_berkas,
          kelas: h.prediksi[0].kelas,
          keyakinan: h.prediksi[0].keyakinan,
          pratinjau: h.pratinjau,
        }))
      setRiwayat((lama) => [...baru, ...lama].slice(0, 60))
      setAntrean([])
    } catch (e) {
      setGalat(e.message)
    } finally {
      setSedangProses(false)
    }
  }

  const siap = status?.status === 'siap'

  return (
    <div className="app-shell">
      <header className="topbar">
        <Wordmark />
        <span className="topbar-spacer" />

        <span className="status-chip" title={statusGalat ?? ''}>
          <i className="status-dot" data-on={siap ? 'true' : 'false'} />
          {siap ? (
            <>
              <span className="mono">{status.model.model.split('.')[0]}</span>
              {akurasi && <span className="akurasi">· akurasi {akurasi}</span>}
            </>
          ) : (
            'Model belum siap'
          )}
        </span>

        <button
          className="icon-btn"
          type="button"
          onClick={() => setTema((t) => (t === 'gelap' ? 'terang' : 'gelap'))}
          aria-label={tema === 'gelap' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
        >
          {tema === 'gelap' ? <IkonTerang /> : <IkonGelap />}
        </button>
      </header>

      <main className="page">
        <section className="hero">
          <h1 className="display hero-title">
            Foto sampahnya. <span className="accent">Ketahui</span> bak mana yang benar.
          </h1>
          <p className="hero-lede">
            Model yang dilatih pada ribuan foto sampah mengenali enam material — kardus, kaca,
            logam, kertas, plastik, dan residu — lalu memberi tahu Anda cara menyiapkannya sebelum
            dibuang.
          </p>
        </section>

        {statusGalat && (
          <div className="alert">
            <b>Backend tidak dapat dihubungi</b>
            {statusGalat}. Pastikan server FastAPI berjalan di port 8000 dan file model ada di
            folder <code>backend/models</code>.
          </div>
        )}

        <div className="workbench">
          <Intake
            antrean={antrean}
            setAntrean={setAntrean}
            onKirim={periksa}
            sedangProses={sedangProses}
            onBukaKamera={() => setKameraTerbuka(true)}
          />

          <section className="panel" aria-labelledby="judul-hasil" aria-live="polite">
            <div className="panel-head">
              <h2 id="judul-hasil">Hasil pemeriksaan</h2>
              {hasil.length > 0 && (
                <span className="eyebrow count mono">{hasil.length} kartu</span>
              )}
            </div>
            <div className="panel-body">
              {galat && (
                <div className="alert">
                  <b>Gagal memeriksa</b>
                  {galat}
                </div>
              )}

              {hasil.length === 0 ? (
                <div className="empty">
                  <IkonKosong aria-hidden="true" />
                  <span className="empty-title">Belum ada yang diperiksa</span>
                  <p>
                    Tambahkan foto di panel sebelah kiri. Hasilnya muncul di sini lengkap dengan
                    tujuan tempat sampah dan langkah persiapannya.
                  </p>
                </div>
              ) : (
                <div className="results">
                  {hasil.map((h, i) => (
                    <ResultCard hasil={h} key={`${h.nama_berkas}-${i}`} />
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        <Ledger riwayat={riwayat} onKosongkan={() => setRiwayat([])} />
        <Reference panduan={panduan} />
      </main>

      <footer className="site-foot">
        <span>
          Model {status?.model?.model ?? '—'} · dilatih pada {status?.model?.dataset ?? 'TrashNet'}
        </span>
        <span>
          Skema warna bak sampah mengikuti konvensi lima warna yang lazim dipakai pemda di
          Indonesia. Cek aturan daerah Anda bila berbeda.
        </span>
      </footer>

      {kameraTerbuka && (
        <CameraSheet
          onTutup={() => setKameraTerbuka(false)}
          onAmbil={(file) => setAntrean((l) => [...l, file].slice(0, 12))}
        />
      )}
    </div>
  )
}
