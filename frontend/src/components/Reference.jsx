import { warna } from '../api'

/** Daftar keenam kelas beserta tujuan pembuangannya — dibaca dari backend. */
export default function Reference({ panduan }) {
  if (!panduan?.kelas?.length) return null

  return (
    <section className="panel ledger" aria-labelledby="judul-referensi">
      <div className="panel-head">
        <h2 id="judul-referensi">Panduan enam material</h2>
        <span className="eyebrow count">skema 5 warna tempat sampah</span>
      </div>
      <div className="panel-body">
        <div className="ref-grid">
          {panduan.kelas.map((k) => (
            <article className="ref-card" key={k.kelas} style={{ '--material': warna(k.kelas) }}>
              <div className="ref-name">{k.label}</div>
              <p className="ref-body">{k.ringkas}</p>
              <span className="ref-bin">
                <i
                  className="bin-swatch"
                  style={{ background: k.tempat_sampah.hex }}
                  aria-hidden="true"
                />
                Tempat sampah {k.tempat_sampah.nama}
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
