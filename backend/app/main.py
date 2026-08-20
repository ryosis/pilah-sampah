"""API FastAPI untuk aplikasi pilah sampah."""
from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from . import config
from .model import ModelNotFound, WasteClassifier
from .waste_guide import BINS, all_guides, guide_for

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-7s %(name)s  %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger("pilah-sampah")

MAX_BYTES = int(config.MAX_FILE_MB * 1024 * 1024)
JENIS_DIIZINKAN = {"image/jpeg", "image/png", "image/webp", "image/bmp", "image/heic"}

state: dict = {"classifier": None, "error": None}


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Model dimuat sekali saat server menyala, bukan tiap permintaan."""
    try:
        state["classifier"] = WasteClassifier(
            config.MODEL_DIR, torch_threads=config.TORCH_THREADS
        )
    except ModelNotFound as exc:
        state["error"] = str(exc)
        log.error("Model gagal dimuat: %s", exc)
    except Exception as exc:                            # noqa: BLE001
        state["error"] = f"{type(exc).__name__}: {exc}"
        log.exception("Model gagal dimuat")
    yield
    state.clear()


app = FastAPI(
    title="Pilah Sampah API",
    description="Klasifikasi jenis sampah dari gambar + panduan pembuangannya.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


def get_classifier() -> WasteClassifier:
    if state.get("classifier") is None:
        raise HTTPException(
            status_code=503,
            detail=state.get("error") or "Model belum siap.",
        )
    return state["classifier"]


# ------------------------------------------------------------------ endpoint
@app.get("/api/health", tags=["sistem"])
def health():
    """Status server + informasi model yang sedang dimuat."""
    clf = state.get("classifier")
    if clf is None:
        return JSONResponse(
            status_code=503,
            content={"status": "model-tidak-siap", "pesan": state.get("error")},
        )
    return {
        "status": "siap",
        "model": clf.info(),
        "ambang_ragu": config.LOW_CONFIDENCE,
        "maks_berkas": config.MAX_FILES_PER_REQUEST,
        "maks_ukuran_mb": config.MAX_FILE_MB,
    }


@app.get("/api/classes", tags=["referensi"])
def classes():
    """Daftar kelas beserta panduan pembuangannya (dipakai halaman Panduan)."""
    clf = get_classifier()
    return {"kelas": all_guides(clf.class_names), "tempat_sampah": BINS}


@app.post("/api/predict", tags=["inferensi"])
async def predict(files: list[UploadFile] = File(...)):
    """Klasifikasikan satu atau beberapa gambar sekaligus."""
    clf = get_classifier()

    if not files:
        raise HTTPException(400, "Tidak ada berkas yang dikirim.")
    if len(files) > config.MAX_FILES_PER_REQUEST:
        raise HTTPException(
            400,
            f"Maksimal {config.MAX_FILES_PER_REQUEST} gambar sekali kirim, "
            f"diterima {len(files)}.",
        )

    hasil = []
    for berkas in files:
        item: dict = {"nama_berkas": berkas.filename or "tanpa-nama"}
        try:
            if berkas.content_type and berkas.content_type not in JENIS_DIIZINKAN:
                raise ValueError(f"Tipe berkas {berkas.content_type} tidak didukung.")

            raw = await berkas.read()
            if not raw:
                raise ValueError("Berkas kosong.")
            if len(raw) > MAX_BYTES:
                raise ValueError(
                    f"Ukuran {len(raw)/1024/1024:.1f} MB melebihi batas "
                    f"{config.MAX_FILE_MB:.0f} MB."
                )

            keluaran = clf.predict_bytes(raw, top_k=config.TOP_K)
            teratas = keluaran["prediksi"][0]
            item.update(keluaran)
            item["panduan"] = guide_for(teratas["kelas"])
            item["ragu"] = teratas["keyakinan"] < config.LOW_CONFIDENCE
            item["ok"] = True
        except Exception as exc:                        # noqa: BLE001
            log.warning("Gagal memproses %s: %s", item["nama_berkas"], exc)
            item["ok"] = False
            item["pesan"] = str(exc)
        finally:
            await berkas.close()
        hasil.append(item)

    return {"jumlah": len(hasil), "hasil": hasil}


@app.get("/", include_in_schema=False)
def root():
    return {
        "aplikasi": "Pilah Sampah API",
        "dokumentasi": "/docs",
        "cek_status": "/api/health",
    }
