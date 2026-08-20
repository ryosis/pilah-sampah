import { useRef, useState } from 'react'
import { IkonBerkas, IkonKamera, IkonUnggah } from './Icons'

const MAKS = 12

/** Panel kiri: tempat gambar masuk — seret, pilih berkas, atau potret kamera. */
export default function Intake({ antrean, setAntrean, onKirim, sedangProses, onBukaKamera }) {
  const inputRef = useRef(null)
  const [drag, setDrag] = useState(false)

  function tambah(daftar) {
    const gambar = Array.from(daftar).filter((f) => f.type.startsWith('image/'))
    setAntrean((lama) => [...lama, ...gambar].slice(0, MAKS))
  }

  function handleDrop(e) {
    e.preventDefault()
    setDrag(false)
    tambah(e.dataTransfer.files)
  }

  return (
    <section className="panel" aria-labelledby="judul-intake">
      <div className="panel-head">
        <h2 id="judul-intake">Masukkan gambar</h2>
        <span className="eyebrow count mono">
          {antrean.length}/{MAKS}
        </span>
      </div>

      <div className="panel-body">
        <div
          className="dropzone"
          data-drag={drag}
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              inputRef.current?.click()
            }
          }}
          onDragOver={(e) => {
            e.preventDefault()
            setDrag(true)
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={handleDrop}
        >
          <IkonUnggah aria-hidden="true" />
          <span className="dropzone-title">Seret foto ke sini</span>
          <span className="dropzone-hint">
            Atau klik untuk memilih dari perangkat. JPG, PNG, atau WEBP — sampai {MAKS} foto sekaligus.
          </span>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              tambah(e.target.files)
              e.target.value = ''
            }}
          />
        </div>

        <div className="btn-row">
          <button className="btn" type="button" onClick={() => inputRef.current?.click()}>
            <IkonBerkas aria-hidden="true" />
            Pilih berkas
          </button>
          <button className="btn" type="button" onClick={onBukaKamera}>
            <IkonKamera aria-hidden="true" />
            Potret sekarang
          </button>
        </div>

        {antrean.length > 0 && (
          <>
            <div className="queue">
              {antrean.map((f, i) => (
                <div className="queue-item" key={`${f.name}-${i}`}>
                  <img src={URL.createObjectURL(f)} alt="" />
                  <button
                    className="queue-remove"
                    type="button"
                    aria-label={`Hapus ${f.name} dari antrean`}
                    onClick={() => setAntrean((l) => l.filter((_, j) => j !== i))}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <div className="btn-row">
              <button
                className="btn btn-primary"
                type="button"
                onClick={onKirim}
                disabled={sedangProses}
              >
                {sedangProses && <span className="spinner" aria-hidden="true" />}
                {sedangProses
                  ? 'Memeriksa…'
                  : `Periksa ${antrean.length} foto`}
              </button>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => setAntrean([])}
                disabled={sedangProses}
              >
                Kosongkan
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
