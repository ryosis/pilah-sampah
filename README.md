# PILAH — aplikasi pemilah sampah

Aplikasi web yang menerima foto sampah, mengenali materialnya dengan model
ConvNeXt-Tiny hasil training Anda, lalu memberi tahu tempat sampah mana yang
benar beserta cara menyiapkannya.

**Frontend** React 19 + Vite · **Backend** FastAPI + PyTorch · **Deploy** Docker Compose

---

## 1. Sebelum mulai: taruh file modelnya

Salin file hasil training ke `backend/models/`:

| File | Wajib? | Keterangan |
|---|---|---|
| `model_full.pt` | salah satu | TorchScript. **Dipakai lebih dulu** karena tidak butuh library `timm`. |
| `best_model.pth` | salah satu | Checkpoint PyTorch. Dipakai bila TorchScript tidak ada. |
| `labels.json` | wajib bila hanya ada `model_full.pt` | Sumber nama kelas. |
| `training_info.json` | opsional | Menampilkan akurasi model di header aplikasi. |


Backend memilih format secara otomatis dan mencetak pilihannya di log saat
menyala:

```
Model siap: convnext_tiny.fb_in22k_ft_in1k (torchscript) | 6 kelas | 224px | device=cpu
```

---

## 2. Menjalankan

### Cara A — Docker (paling ringkas)

Dari dalam folder `pilah-sampah`:

```bash
docker-compose up --build
```

Buka **http://localhost:8080**. Dokumentasi API di http://localhost:8000/docs.

> **Dua gaya perintah, keduanya bisa.** `docker-compose` (pakai tanda hubung)
> adalah Compose v1, sedangkan `docker compose` (pakai spasi) adalah Compose v2
> yang menyatu dengan Docker modern. `docker-compose.yml` di proyek ini sudah
> memuat kunci `version: "3"` sehingga **jalan di keduanya**. Pada v2 akan muncul
> peringatan *"the attribute version is obsolete"* — abaikan saja, itu bukan error.
>
> Cek versi Anda: `docker-compose version` dan `docker compose version`.

> **Butuh memori.** Proses build memasang PyTorch dan memerlukan sekitar **4 GB**
> memori. Atur di Docker Desktop → Settings → Resources → Memory. Pada backend
> WSL 2, batasnya diatur lewat `C:\Users\NamaAnda\.wslconfig`:
> ```
> [wsl2]
> memory=6GB
> processors=4
> ```
> lalu `wsl --shutdown` di PowerShell dan buka lagi Docker Desktop.

Build pertama mengunduh PyTorch versi CPU (~200 MB), jadi butuh beberapa menit.
Setelah itu jauh lebih cepat karena tersimpan di cache. Mengganti file model
**tidak** perlu build ulang — folder `backend/models` dipasang sebagai volume,
cukup `docker-compose restart backend`.

Menghentikan: tekan `Ctrl+C`, lalu `docker-compose down`.

**Kalau muncul `Unsupported config option for services: 'backend'`** — itu berarti
Anda memakai Compose v1 pada `docker-compose.yml` yang tidak punya kunci `version`.
Pastikan baris `version: "3"` ada di baris paling atas berkas tersebut.

### Cara B — tanpa Docker

Windows: klik dua kali **`jalankan.bat`**
macOS/Linux: `chmod +x jalankan.sh && ./jalankan.sh`

Skrip itu membuat virtual environment, memasang dependensi (sekali saja), lalu
menyalakan backend dan frontend. Aplikasi terbuka di **http://localhost:5173**.

### Cara C — manual, dua terminal

```bash
# Terminal 1 — backend
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install --index-url https://download.pytorch.org/whl/cpu torch torchvision
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Terminal 2 — frontend
cd frontend
npm install
npm run dev
```

---

## 3. Yang bisa dilakukan aplikasi

- **Unggah banyak foto sekaligus** — seret ke area unggah atau pilih dari berkas, sampai 12 foto per pengiriman.
- **Potret langsung dari kamera** — memakai kamera belakang di ponsel. Browser hanya mengizinkan kamera pada `localhost` atau `https`.
- **Hasil per foto** — material terdeteksi, persentase keyakinan, dan waktu proses.
- **Sebaran keyakinan** — satu pita yang terbagi menjadi enam segmen warna material. Karena keenam peluang selalu berjumlah 100%, bentuk ini jujur secara statistik; tiga batang terpisah tidak menjumlah apa pun.
- **Panduan pembuangan** — tempat sampah tujuan, tiga langkah persiapan, hal yang perlu dihindari, perkiraan waktu terurai.
- **Peringatan keyakinan rendah** — di bawah 55% hasil ditandai dan pengguna diminta memotret ulang.
- **Riwayat sesi + hitungan per material** — rekap apa saja yang sudah dipindai.
- **Mode terang/gelap** — mengikuti setelan sistem, bisa diganti manual.

---

## 4. API

| Metode | Alamat | Fungsi |
|---|---|---|
| `GET` | `/api/health` | Status server, nama model, daftar kelas, akurasi |
| `GET` | `/api/classes` | Panduan enam material + skema warna tempat sampah |
| `POST` | `/api/predict` | Kirim satu/banyak gambar (`multipart/form-data`, field `files`) |

Contoh:

```bash
curl -X POST http://localhost:8000/api/predict \
  -F "files=@botol.jpg" -F "files=@kardus.jpg"
```

Potongan responsnya:

```json
{
  "jumlah": 1,
  "hasil": [{
    "nama_berkas": "kardus.jpg",
    "ok": true,
    "prediksi": [{"kelas": "cardboard", "keyakinan": 86.19}],
    "distribusi": [{"kelas": "cardboard", "keyakinan": 86.19}, "..."],
    "panduan": {"label": "Kardus", "tempat_sampah": {"nama": "Biru", "hex": "#28518F"}},
    "ragu": false,
    "waktu_ms": 84.2
  }]
}
```

Satu berkas yang gagal (rusak, terlalu besar, format salah) **tidak**
menggagalkan berkas lain — item tersebut dikembalikan dengan `"ok": false`
beserta pesannya.

---

## 5. Pengaturan

Semua lewat environment variable (lihat `backend/app/config.py` dan bagian
`environment:` di `docker-compose.yml`):

| Variabel | Bawaan | Arti |
|---|---|---|
| `MODEL_DIR` | `backend/models` | Lokasi file model |
| `TOP_K` | `3` | Berapa tebakan teratas dikirim |
| `LOW_CONFIDENCE` | `55` | Ambang penanda "ragu" (persen) |
| `MAX_FILE_MB` | `10` | Batas ukuran per gambar |
| `MAX_FILES_PER_REQUEST` | `12` | Batas jumlah gambar per pengiriman |
| `ALLOWED_ORIGINS` | localhost:5173, :8080 | Asal yang boleh memanggil API (CORS) |
| `TORCH_THREADS` | `0` (otomatis) | Jumlah thread CPU PyTorch |

Frontend memakai `VITE_API_BASE` bila backend berada di domain lain. Kosongkan
untuk pemakaian normal — permintaan `/api` diteruskan oleh Vite (saat `npm run
dev`) atau nginx (di Docker).

---

## 6. Struktur folder

```
pilah-sampah/
├── docker-compose.yml
├── jalankan.bat / jalankan.sh
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── models/                  <- taruh file model di sini
│   └── app/
│       ├── main.py              endpoint FastAPI
│       ├── model.py             pemuat model + inferensi
│       ├── config.py            pengaturan
│       └── waste_guide.py       isi panduan pembuangan
└── frontend/
    ├── Dockerfile · nginx.conf · vite.config.js
    └── src/
        ├── App.jsx              rangka halaman & state
        ├── api.js               pemanggilan backend + warna material
        ├── styles.css           seluruh sistem visual
        └── components/
            ├── Intake.jsx       area unggah & kamera
            ├── CameraSheet.jsx  jendela kamera
            ├── ResultCard.jsx   plakat hasil + panduan
            ├── Belt.jsx         pita sebaran keyakinan
            ├── Ledger.jsx       riwayat & hitungan
            ├── Reference.jsx    panduan enam material
            └── Icons.jsx        ikon SVG
```

---

## 7. Kalau ada masalah

| Gejala | Penyebab | Solusi |
|---|---|---|
| Header merah "Model belum siap" | File model tidak ditemukan | Cek isi `backend/models`, lihat log backend |
| `Backend tidak dapat dihubungi` | FastAPI belum jalan | Jalankan uvicorn di port 8000, buka `/api/health` di browser |
| Tombol kamera tidak berfungsi | Halaman bukan `localhost`/`https` | Akses lewat `http://localhost:...` atau pasang sertifikat https |
| `size mismatch` saat memuat `.pth` | Arsitektur/jumlah kelas tidak cocok | Pastikan `model_name` di checkpoint sesuai |
| Prediksi meleset di foto sendiri | Objek terlalu jauh, latar ramai | Foto dari dekat, satu objek, latar polos, cahaya cukup |
| `Unsupported config option for services: 'backend'` | Memakai `docker-compose` v1 pada berkas tanpa kunci `version` | Pastikan `version: "3"` ada di baris pertama `docker-compose.yml` |
| `Drive has not been shared` / volume kosong | Docker Desktop belum diizinkan membaca drive tempat proyek berada | Docker Desktop → Settings → Resources → File sharing, tambahkan drive-nya (mis. `D:`) |
| `RuntimeError: can't start new thread` saat build | Mesin virtual Docker kehabisan memori saat pip mengunduh PyTorch | Sudah ditangani lewat `PIP_PROGRESS_BAR=off` di Dockerfile; bila masih terjadi naikkan memori Docker Desktop ke 4–6 GB |
| Frontend jalan tapi `Server menjawab 502` | Backend mati (`exited with code 139`) karena kontainer tidak boleh membuat thread | Sudah ditangani lewat `security_opt: seccomp:unconfined` + `*_NUM_THREADS=1`; jalankan `docker-compose up --build`. Perbaikan jangka panjang: perbarui Docker Desktop |
| `pthread_create failed ... Operation not permitted` | Daftar seccomp Docker Desktop lama menolak syscall `clone3` | Sama seperti di atas |
| Build Docker lama sekali | Mengunduh PyTorch | Wajar di build pertama; berikutnya memakai cache |

---

### Perintah untuk mendiagnosis

| Perintah | Gunanya |
|---|---|
| `docker-compose logs backend` | Log backend saja, tanpa tercampur nginx |
| `docker ps -a` | Status kontainer; kolom STATUS menampilkan `Exited (139)` bila backend mati |
| `curl http://localhost:8000/api/health` | Menguji backend langsung, memotong nginx |
| `docker-compose exec backend ls -la /app/models` | Memastikan file model terlihat dari dalam kontainer |

Arti kode keluar: `0` normal · `1` galat aplikasi · `137` kehabisan memori ·
`139` segmentation fault (biasanya masalah thread / pustaka C).

---

## 8. Catatan

- Model dilatih pada dataset TrashNet yang isinya foto **satu objek di atas latar
  putih**. Foto tumpukan sampah campur atau latar ramai akan menurunkan
  akurasinya. Ini batasan datanya, bukan bug aplikasi.
- Skema lima warna tempat sampah (hijau/kuning/merah/biru/abu-abu) adalah
  konvensi yang diadopsi banyak pemerintah daerah, bukan satu aturan nasional
  tunggal. Sesuaikan isi `backend/app/waste_guide.py` bila daerah Anda berbeda.
- Untuk dipakai publik, tambahkan pembatasan laju permintaan (rate limit),
  HTTPS, dan batasi `ALLOWED_ORIGINS` ke domain Anda saja.
