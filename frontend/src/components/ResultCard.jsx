import Belt from './Belt'
import { IkonPeringatan } from './Icons'
import { namaKelas, warna } from '../api'

/** Plakat hasil: satu kartu per foto, meniru pelat penanda bak sampah. */
export default function ResultCard({ hasil }) {
  if (!hasil.ok) {
    return (
      <div className="alert reveal">
        <b>{hasil.nama_berkas}</b>
        {hasil.pesan}
      </div>
    )
  }

  const teratas = hasil.prediksi[0]
  const p = hasil.panduan
  const gaya = {
    '--material': warna(teratas.kelas),
    '--bin': p.tempat_sampah.hex,
  }

  return (
    <article className="placard reveal" style={gaya}>
      <div className="placard-band" aria-hidden="true" />
      <div className="placard-main">
        <div className="placard-top">
          {hasil.pratinjau && <img className="placard-thumb" src={hasil.pratinjau} alt="" />}
          <div className="placard-id">
            <p className="eyebrow">Terdeteksi sebagai</p>
            <h3 className="placard-name">{p.label}</h3>
            <p className="placard-score">
              keyakinan <b>{teratas.keyakinan.toFixed(2)}%</b>
              {hasil.prediksi[1] && (
                <>
                  {' '}· kemungkinan lain: {namaKelas(hasil.prediksi[1].kelas)} (
                  {hasil.prediksi[1].keyakinan.toFixed(1)}%)
                </>
              )}
            </p>
            <p className="placard-file mono">{hasil.nama_berkas} · {hasil.waktu_ms} ms</p>
          </div>
        </div>

        <span className="bin-tag">
          <i className="bin-swatch" aria-hidden="true" />
          Buang ke tempat sampah {p.tempat_sampah.nama} — {p.tempat_sampah.untuk}
        </span>

        {hasil.ragu && (
          <p className="ragu-note">
            <IkonPeringatan aria-hidden="true" />
            <span>
              Keyakinan model rendah. Foto ulang objeknya dari dekat dengan latar polos dan cahaya
              cukup, atau putuskan sendiri memakai panduan di bawah.
            </span>
          </p>
        )}

        <Belt distribusi={hasil.distribusi} />

        <div className="guide">
          <p className="guide-lede">{p.ringkas}</p>

          <p className="eyebrow" style={{ marginBottom: 8 }}>Langkah persiapan</p>
          <ol className="steps">
            {p.langkah.map((langkah, i) => (
              <li className="step" key={i}>
                <span className="step-n">{i + 1}</span>
                <span>{langkah}</span>
              </li>
            ))}
          </ol>

          {p.hindari && (
            <p className="avoid">
              <IkonPeringatan aria-hidden="true" />
              <span>{p.hindari}</span>
            </p>
          )}

          <div className="facts">
            <span className="fact">
              Perkiraan terurai <b>{p.terurai}</b>
            </span>
            <span className="fact">
              Potensi daur ulang <b>{p.daur_ulang}</b>
            </span>
            {p.nilai && (
              <span className="fact" style={{ flex: '1 1 260px' }}>
                Tahukah Anda <b style={{ fontWeight: 500, fontFamily: 'var(--font-body)' }}>{p.nilai}</b>
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
