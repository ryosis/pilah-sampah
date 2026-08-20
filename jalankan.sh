#!/usr/bin/env bash
# ============================================================
#  PILAH - jalankan aplikasi di macOS / Linux tanpa Docker
# ============================================================
set -e
cd "$(dirname "$0")"

echo "[1/3] Memeriksa file model..."
if [ ! -f backend/models/best_model.pth ] && [ ! -f backend/models/model_full.pt ]; then
  echo "  TIDAK ADA MODEL di backend/models"
  echo "  Salin best_model.pth dan/atau model_full.pt ke folder tersebut lebih dulu."
  exit 1
fi
echo "     OK"

echo "[2/3] Menyiapkan backend..."
if [ ! -d backend/.venv ]; then
  python3 -m venv backend/.venv
  backend/.venv/bin/pip install -q --upgrade pip
  echo "     Memasang PyTorch versi CPU (unduhan besar, sabar ya)..."
  backend/.venv/bin/pip install -q --index-url https://download.pytorch.org/whl/cpu torch torchvision
  backend/.venv/bin/pip install -q -r backend/requirements.txt
fi
(cd backend && ../backend/.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000) &
BACKEND_PID=$!

echo "[3/3] Menyiapkan frontend..."
[ -d frontend/node_modules ] || (cd frontend && npm install)
(cd frontend && npm run dev) &
FRONTEND_PID=$!

echo ""
echo "============================================================"
echo "  Aplikasi terbuka di   http://localhost:5173"
echo "  Dokumentasi API di    http://localhost:8000/docs"
echo "  Tekan Ctrl+C untuk menghentikan keduanya."
echo "============================================================"

trap 'kill $BACKEND_PID $FRONTEND_PID 2>/dev/null' EXIT INT TERM
wait
