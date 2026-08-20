import { namaKelas, warna } from '../api'

/** Riwayat sesi + hitungan per material. Angka pakai huruf mono agar sejajar. */
export default function Ledger({ riwayat, onKosongkan }) {
  if (riwayat.length === 0) return null

  const hitung = riwayat.reduce((acc, r) => {
    acc[r.kelas] = (acc[r.kelas] || 0) + 1
    return acc
  }, {})
  const urut = Object.entries(hitung).sort((a, b) => b[1] - a[1])

  return (
    <section className="panel ledger" aria-labelledby="judul-riwayat">
      <div className="panel-head">
        <h2 id="judul-riwayat">Riwayat sesi ini</h2>
        <span className="eyebrow count mono">{riwayat.length} foto</span>
        <button className="btn btn-ghost" type="button" onClick={onKosongkan}>
          Hapus riwayat
        </button>
      </div>

      <div className="panel-body">
        <div className="tally">
          {urut.map(([kelas, jumlah]) => (
            <div className="tally-cell" key={kelas} style={{ '--material': warna(kelas) }}>
              <div className="tally-num">{jumlah}</div>
              <div className="tally-name">{namaKelas(kelas)}</div>
            </div>
          ))}
        </div>

        <ul className="history">
          {riwayat.map((r) => (
            <li className="history-row" key={r.id} style={{ '--material': warna(r.kelas) }}>
              {r.pratinjau ? <img src={r.pratinjau} alt="" /> : <span />}
              <span className="history-name">{r.nama}</span>
              <span className="history-class">{namaKelas(r.kelas)}</span>
              <span className="history-score">{r.keyakinan.toFixed(1)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
