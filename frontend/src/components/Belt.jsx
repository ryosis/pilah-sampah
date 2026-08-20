import { warna, namaKelas } from '../api'

/**
 * Pita distribusi — elemen visual khas aplikasi ini.
 *
 * Satu batang utuh yang terbagi menjadi enam segmen berwarna material,
 * seperti ban berjalan pemilahan. Karena keenam peluang selalu berjumlah
 * 100%, bentuk "satu batang terbagi" jujur secara statistik — berbeda
 * dengan tiga batang terpisah yang tidak menjumlah apa pun.
 */
export default function Belt({ distribusi, tampilkanLegenda = true, tinggi }) {
  const urut = [...distribusi].sort((a, b) => b.keyakinan - a.keyakinan)

  return (
    <div className="belt-wrap">
      <div className="belt-head">
        <p className="eyebrow">Sebaran keyakinan</p>
        <span className="eyebrow">total 100%</span>
      </div>

      <div
        className="belt"
        style={tinggi ? { height: tinggi } : undefined}
        role="img"
        aria-label={
          'Sebaran keyakinan: ' +
          urut.map((d) => `${namaKelas(d.kelas)} ${d.keyakinan.toFixed(1)} persen`).join(', ')
        }
      >
        {urut.map((d) => (
          <div
            key={d.kelas}
            className="belt-seg"
            style={{ width: `${d.keyakinan}%`, background: warna(d.kelas) }}
            title={`${namaKelas(d.kelas)} — ${d.keyakinan.toFixed(2)}%`}
          >
            {d.keyakinan >= 14 && <span>{Math.round(d.keyakinan)}%</span>}
          </div>
        ))}
      </div>

      {tampilkanLegenda && (
        <div className="belt-legend">
          {urut.map((d) => (
            <span className="legend-item" key={d.kelas}>
              <i className="legend-swatch" style={{ background: warna(d.kelas) }} />
              {namaKelas(d.kelas)}
              <span className="legend-val">{d.keyakinan.toFixed(1)}%</span>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
