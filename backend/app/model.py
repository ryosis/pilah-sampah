"""Pemuat model + inferensi.

Mendukung dua format sekaligus dan memilih otomatis:
  1. model_full.pt  -> TorchScript. Tidak butuh library timm, paling ringan.
  2. best_model.pth -> state_dict + timm. Dipakai bila TorchScript tidak ada.

Metadata (nama kelas, ukuran gambar, mean/std) diambil dari checkpoint .pth
bila tersedia, karena di situlah semuanya tersimpan lengkap. Bila hanya ada
TorchScript, metadata dibaca dari labels.json / training_info.json.
"""
from __future__ import annotations

import io
import json
import logging
import time
from pathlib import Path

import torch
import torch.nn.functional as F
from PIL import Image, ImageOps
from torchvision import transforms

log = logging.getLogger("pilah-sampah.model")

IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]


class ModelNotFound(RuntimeError):
    pass


class WasteClassifier:
    """Membungkus model terlatih menjadi satu objek yang siap dipakai API."""

    def __init__(self, model_dir: Path, torch_threads: int = 0):
        self.model_dir = Path(model_dir)
        if torch_threads > 0:
            torch.set_num_threads(torch_threads)

        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.ts_path = self._find("model_full.pt")
        self.pth_path = self._find("best_model.pth")

        if self.ts_path is None and self.pth_path is None:
            raise ModelNotFound(
                f"Tidak ada model di {self.model_dir}. "
                "Salin best_model.pth dan/atau model_full.pt ke folder tersebut."
            )

        meta = self._read_metadata()
        self.class_names: list[str] = meta["class_names"]
        self.img_size: int = meta["img_size"]
        self.mean: list[float] = meta["mean"]
        self.std: list[float] = meta["std"]
        self.model_name: str = meta["model_name"]
        self.trained_acc = meta.get("test_acc")
        self.dataset = meta.get("dataset")

        self.model, self.backend = self._build_model(meta.pop("state_dict", None))
        self.model.eval()

        # Transformasi HARUS sama persis dengan yang dipakai saat validasi
        self.transform = transforms.Compose([
            transforms.Resize(int(self.img_size * 1.14)),
            transforms.CenterCrop(self.img_size),
            transforms.ToTensor(),
            transforms.Normalize(self.mean, self.std),
        ])

        self._warmup()
        log.info(
            "Model siap: %s (%s) | %d kelas | %dpx | device=%s",
            self.model_name, self.backend, len(self.class_names),
            self.img_size, self.device,
        )

    # ------------------------------------------------------------------ util
    def _find(self, filename: str) -> Path | None:
        """Cari file di folder model, termasuk satu tingkat subfolder."""
        direct = self.model_dir / filename
        if direct.is_file():
            return direct
        if self.model_dir.is_dir():
            for child in sorted(self.model_dir.iterdir()):
                if child.is_dir() and (child / filename).is_file():
                    return child / filename
        return None

    def _read_json(self, filename: str) -> dict | None:
        path = self._find(filename)
        if path is None:
            return None
        try:
            return json.loads(path.read_text(encoding="utf-8"))
        except Exception as exc:                       # noqa: BLE001
            log.warning("Gagal membaca %s: %s", path, exc)
            return None

    # -------------------------------------------------------------- metadata
    def _read_metadata(self) -> dict:
        if self.pth_path is not None:
            ckpt = torch.load(self.pth_path, map_location="cpu", weights_only=False)
            return {
                "class_names": list(ckpt["class_names"]),
                "img_size": int(ckpt.get("img_size", 224)),
                "mean": list(ckpt.get("mean", IMAGENET_MEAN)),
                "std": list(ckpt.get("std", IMAGENET_STD)),
                "model_name": ckpt.get("model_name", "tidak diketahui"),
                "test_acc": ckpt.get("test_acc"),
                "dataset": ckpt.get("dataset"),
                "state_dict": ckpt["state_dict"],
            }

        # Hanya TorchScript: rakit metadata dari file JSON pendamping
        labels = self._read_json("labels.json") or {}
        info = self._read_json("training_info.json") or {}
        class_names = labels.get("class_names") or info.get("class_names")
        if not class_names:
            raise ModelNotFound(
                "model_full.pt ditemukan tetapi nama kelas tidak diketahui. "
                "Sertakan labels.json atau best_model.pth."
            )
        return {
            "class_names": list(class_names),
            "img_size": int((info.get("config") or {}).get("img_size", 224)),
            "mean": IMAGENET_MEAN,
            "std": IMAGENET_STD,
            "model_name": info.get("model_terpilih", "TorchScript"),
            "test_acc": (info.get("hasil_test") or {}).get("accuracy"),
            "dataset": info.get("dataset"),
            "state_dict": None,
        }

    # ----------------------------------------------------------------- model
    def _build_model(self, state_dict):
        if self.ts_path is not None:
            model = torch.jit.load(str(self.ts_path), map_location=self.device)
            del state_dict                              # bebaskan memori
            return model, "torchscript"

        try:
            import timm
        except ImportError as exc:                      # noqa: BLE001
            raise ModelNotFound(
                "Hanya ada best_model.pth, jadi library timm dibutuhkan. "
                "Jalankan: pip install timm"
            ) from exc

        model = timm.create_model(
            self.model_name, pretrained=False, num_classes=len(self.class_names)
        )
        model.load_state_dict(state_dict)
        return model.to(self.device), "timm"

    def _warmup(self):
        """Sekali jalan kosong agar permintaan pertama tidak terasa lambat."""
        dummy = torch.zeros(1, 3, self.img_size, self.img_size, device=self.device)
        with torch.no_grad():
            self.model(dummy)

    # ------------------------------------------------------------- inferensi
    @torch.no_grad()
    def predict_bytes(self, raw: bytes, top_k: int = 3) -> dict:
        """Menerima byte gambar, mengembalikan hasil prediksi lengkap."""
        t0 = time.perf_counter()

        image = Image.open(io.BytesIO(raw))
        image = ImageOps.exif_transpose(image)          # hormati rotasi foto HP
        image = image.convert("RGB")
        lebar, tinggi = image.size

        x = self.transform(image).unsqueeze(0).to(self.device)
        probs = F.softmax(self.model(x), dim=1)[0].float().cpu()

        k = min(top_k, len(self.class_names))
        nilai, indeks = probs.topk(k)

        return {
            "prediksi": [
                {"kelas": self.class_names[int(i)], "keyakinan": round(float(v) * 100, 2)}
                for v, i in zip(nilai, indeks)
            ],
            "distribusi": [
                {"kelas": nama, "keyakinan": round(float(p) * 100, 2)}
                for nama, p in zip(self.class_names, probs)
            ],
            "ukuran_asli": {"lebar": lebar, "tinggi": tinggi},
            "waktu_ms": round((time.perf_counter() - t0) * 1000, 1),
        }

    def info(self) -> dict:
        return {
            "model": self.model_name,
            "backend": self.backend,
            "device": str(self.device),
            "jumlah_kelas": len(self.class_names),
            "kelas": self.class_names,
            "ukuran_gambar": self.img_size,
            "akurasi_test": self.trained_acc,
            "dataset": self.dataset,
            "berkas": {
                "torchscript": str(self.ts_path) if self.ts_path else None,
                "checkpoint": str(self.pth_path) if self.pth_path else None,
            },
        }
