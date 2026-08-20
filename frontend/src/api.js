// Semua panggilan ke backend dikumpulkan di sini.
// Saat `npm run dev`, /api diteruskan Vite ke FastAPI (lihat vite.config.js).
// Di Docker, nginx yang meneruskannya. Jadi BASE cukup string kosong.
const BASE = import.meta.env.VITE_API_BASE ?? ''

async function json(res) {
  if (!res.ok) {
    let pesan = `Server menjawab ${res.status}`
    try {
      const data = await res.json()
      if (data.detail) pesan = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail)
      else if (data.pesan) pesan = data.pesan
    } catch {
      /* biarkan pesan bawaan */
    }
    throw new Error(pesan)
  }
  return res.json()
}

export const cekStatus = () => fetch(`${BASE}/api/health`).then(json)

export const ambilPanduan = () => fetch(`${BASE}/api/classes`).then(json)

export function kirimGambar(files) {
  const form = new FormData()
  files.forEach((f) => form.append('files', f, f.name))
  return fetch(`${BASE}/api/predict`, { method: 'POST', body: form }).then(json)
}

// Warna material dipakai di banyak tempat; satu sumber kebenaran.
export const WARNA_KELAS = {
  cardboard: 'var(--m-cardboard)',
  glass: 'var(--m-glass)',
  metal: 'var(--m-metal)',
  paper: 'var(--m-paper)',
  plastic: 'var(--m-plastic)',
  trash: 'var(--m-trash)',
}

export const NAMA_KELAS = {
  cardboard: 'Kardus',
  glass: 'Kaca',
  metal: 'Logam',
  paper: 'Kertas',
  plastic: 'Plastik',
  trash: 'Residu',
}

export const warna = (kelas) => WARNA_KELAS[kelas] ?? 'var(--ink-3)'
export const namaKelas = (kelas) => NAMA_KELAS[kelas] ?? kelas
