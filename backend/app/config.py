"""Pengaturan aplikasi. Semua bisa diubah lewat environment variable."""
import os
from pathlib import Path

# Folder tempat file model diletakkan (best_model.pth / model_full.pt / labels.json)
MODEL_DIR = Path(os.getenv("MODEL_DIR", Path(__file__).resolve().parents[1] / "models"))

# Berapa tebakan teratas yang dikirim ke frontend
TOP_K = int(os.getenv("TOP_K", "3"))

# Batas keamanan unggahan
MAX_FILE_MB = float(os.getenv("MAX_FILE_MB", "10"))
MAX_FILES_PER_REQUEST = int(os.getenv("MAX_FILES_PER_REQUEST", "12"))

# Ambang keyakinan: di bawah ini hasil ditandai "ragu"
LOW_CONFIDENCE = float(os.getenv("LOW_CONFIDENCE", "55"))

# Asal (origin) frontend yang diizinkan memanggil API
ALLOWED_ORIGINS = [
    o.strip()
    for o in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8080,http://127.0.0.1:8080",
    ).split(",")
    if o.strip()
]

# Jumlah thread CPU untuk PyTorch (0 = biarkan PyTorch memutuskan)
TORCH_THREADS = int(os.getenv("TORCH_THREADS", "0"))
