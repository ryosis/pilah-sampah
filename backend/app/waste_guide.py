"""Panduan pembuangan untuk tiap kelas sampah.

Skema 5 warna tempat sampah yang lazim dipakai pemerintah daerah di Indonesia:
    hijau     - organik
    kuning    - anorganik / dapat didaur ulang
    merah     - B3 (bahan berbahaya & beracun)
    biru      - kertas
    abu-abu   - residu (tidak dapat didaur ulang)

Catatan: skema ini konvensi yang diadopsi banyak pemda, bukan satu aturan
nasional tunggal. Sesuaikan bila daerah Anda memakai pembagian lain.
"""

BINS = {
    "biru": {"nama": "Biru", "untuk": "Kertas", "hex": "#28518F"},
    "kuning": {"nama": "Kuning", "untuk": "Anorganik / daur ulang", "hex": "#B07E12"},
    "hijau": {"nama": "Hijau", "untuk": "Organik", "hex": "#2F7A45"},
    "merah": {"nama": "Merah", "untuk": "B3 (berbahaya & beracun)", "hex": "#B4302B"},
    "abu": {"nama": "Abu-abu", "untuk": "Residu", "hex": "#5A6069"},
}

GUIDE = {
    "cardboard": {
        "label": "Kardus",
        "ikon": "kardus",
        "warna": "#8A5A2B",
        "bin": "biru",
        "daur_ulang": "tinggi",
        "ringkas": "Kardus bersih dan kering bernilai jual. Masuk ke tempat sampah kertas.",
        "langkah": [
            "Lepas selotip, staples, dan label plastik.",
            "Pipihkan agar tidak memakan tempat di bak sampah.",
            "Simpan di tempat kering — kardus basah kehilangan nilai daur ulang.",
        ],
        "hindari": "Kardus bekas pizza atau gorengan yang tembus minyak tidak bisa didaur ulang. Sobek bagian yang bersih, sisanya ke residu.",
        "terurai": "≈ 2 bulan",
        "nilai": "Diterima hampir semua bank sampah dan pengepul.",
    },
    "glass": {
        "label": "Kaca",
        "ikon": "botol",
        "warna": "#136B55",
        "bin": "kuning",
        "daur_ulang": "tinggi",
        "ringkas": "Botol dan toples utuh bisa didaur ulang tanpa batas tanpa turun mutu.",
        "langkah": [
            "Kosongkan isinya, bilas sebentar, biarkan kering.",
            "Lepas tutup logam atau plastiknya — dipilah terpisah.",
            "Label kertas boleh dibiarkan menempel.",
        ],
        "hindari": "Pecahan kaca jangan dimasukkan begitu saja. Bungkus rapat dengan kardus atau koran, tulis “KACA PECAH”, lalu buang ke residu demi keselamatan petugas.",
        "terurai": "praktis tidak terurai",
        "nilai": "Botol utuh lebih dihargai daripada kaca pecah.",
    },
    "metal": {
        "label": "Logam",
        "ikon": "kaleng",
        "warna": "#4F677C",
        "bin": "kuning",
        "daur_ulang": "sangat tinggi",
        "ringkas": "Kaleng aluminium dan baja adalah sampah dengan nilai jual tertinggi di rumah tangga.",
        "langkah": [
            "Bilas sisa makanan atau minuman.",
            "Pipihkan kaleng minuman agar hemat tempat.",
            "Kaleng makanan: lipat masuk tutupnya yang tajam ke dalam kaleng.",
        ],
        "hindari": "Kaleng aerosol, cat, oli, dan baterai TIDAK masuk sini — itu B3, buang ke tempat sampah merah atau drop point khusus.",
        "terurai": "≈ 80–200 tahun",
        "nilai": "Mendaur ulang aluminium hanya butuh ~5% energi dibanding membuatnya dari bijih baru.",
    },
    "paper": {
        "label": "Kertas",
        "ikon": "kertas",
        "warna": "#28518F",
        "bin": "biru",
        "daur_ulang": "tinggi",
        "ringkas": "Kertas bersih dan kering langsung ke tempat sampah kertas.",
        "langkah": [
            "Pastikan kering dan bebas sisa makanan.",
            "Lepas sampul plastik, spiral, atau klip logam.",
            "Tumpuk rapi, tidak perlu diremas.",
        ],
        "hindari": "Tisu bekas, kertas berminyak, dan struk belanja termal (yang licin mengkilap) tidak dapat didaur ulang — masuk residu.",
        "terurai": "2–6 minggu",
        "nilai": "Serat kertas bisa didaur ulang 5–7 kali sebelum terlalu pendek.",
    },
    "plastic": {
        "label": "Plastik",
        "ikon": "botol-plastik",
        "warna": "#B2541A",
        "bin": "kuning",
        "daur_ulang": "sedang",
        "ringkas": "Bisa didaur ulang, tapi sangat tergantung jenis plastiknya.",
        "langkah": [
            "Kosongkan dan bilas agar tidak bau dan tidak mengotori material lain.",
            "Cek kode segitiga di badan kemasan.",
            "Kode 1 (PET) dan 2 (HDPE) paling mudah diterima pengepul.",
        ],
        "hindari": "Kantong kresek, sedotan, dan sachet multilayer (kopi, sampo) hampir selalu ditolak pengepul. Kumpulkan terpisah untuk bank sampah yang menerima, atau buang ke residu.",
        "terurai": "20–500 tahun",
        "nilai": "Botol PET bening bersih paling tinggi harganya.",
    },
    "trash": {
        "label": "Residu",
        "ikon": "residu",
        "warna": "#2B2F36",
        "bin": "abu",
        "daur_ulang": "tidak",
        "ringkas": "Tidak dapat didaur ulang dengan fasilitas umum. Tujuannya tempat sampah residu.",
        "langkah": [
            "Pastikan benar tidak ada bagian yang bisa dipilah (kertas, logam, plastik keras).",
            "Bungkus benda tajam sebelum dibuang.",
            "Tekan agar padat untuk mengurangi volume angkut.",
        ],
        "hindari": "Baterai, lampu, elektronik, obat kedaluwarsa, dan kemasan bahan kimia BUKAN residu — semuanya B3, antar ke drop point khusus.",
        "terurai": "bervariasi, umumnya sangat lama",
        "nilai": "Cara terbaik menangani residu adalah mengurangi produksinya sejak awal.",
    },
}

# Nilai cadangan bila model memakai kelas di luar enam di atas
DEFAULT_ENTRY = {
    "label": None,
    "ikon": "residu",
    "warna": "#5A6069",
    "bin": "abu",
    "daur_ulang": "tidak diketahui",
    "ringkas": "Kelas ini belum punya panduan khusus.",
    "langkah": ["Periksa aturan pemilahan di daerah Anda."],
    "hindari": "",
    "terurai": "-",
    "nilai": "",
}


def guide_for(class_name: str) -> dict:
    """Mengembalikan panduan lengkap (termasuk info tempat sampah) untuk satu kelas."""
    entry = dict(GUIDE.get(class_name, DEFAULT_ENTRY))
    entry["kelas"] = class_name
    if entry.get("label") is None:
        entry["label"] = class_name.capitalize()
    entry["tempat_sampah"] = BINS.get(entry["bin"], BINS["abu"])
    return entry


def all_guides(class_names: list[str]) -> list[dict]:
    return [guide_for(c) for c in class_names]
