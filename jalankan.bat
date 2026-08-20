@echo off
REM ============================================================
REM  PILAH - jalankan aplikasi di Windows tanpa Docker
REM  Membuka dua jendela: backend (FastAPI) dan frontend (Vite)
REM ============================================================
setlocal
cd /d "%~dp0"

echo.
echo [1/3] Memeriksa file model...
if not exist "backend\models\best_model.pth" if not exist "backend\models\model_full.pt" (
  echo.
  echo   TIDAK ADA MODEL di backend\models
  echo   Salin best_model.pth dan/atau model_full.pt ke folder tersebut lebih dulu.
  echo.
  pause
  exit /b 1
)
echo      OK

echo.
echo [2/3] Menyiapkan backend...
if not exist "backend\.venv" (
  echo      Membuat virtual environment ^(sekali saja^)...
  python -m venv backend\.venv || goto :gagal
  backend\.venv\Scripts\python -m pip install --upgrade pip -q
  echo      Memasang PyTorch versi CPU ^(unduhan besar, sabar ya^)...
  backend\.venv\Scripts\pip install -q --index-url https://download.pytorch.org/whl/cpu torch torchvision || goto :gagal
  backend\.venv\Scripts\pip install -q -r backend\requirements.txt || goto :gagal
)
start "PILAH backend" cmd /k "cd backend && .venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000"

echo.
echo [3/3] Menyiapkan frontend...
if not exist "frontend\node_modules" (
  echo      Memasang paket npm ^(sekali saja^)...
  cmd /c "cd frontend && npm install" || goto :gagal
)
start "PILAH frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ============================================================
echo   Aplikasi terbuka di   http://localhost:5173
echo   Dokumentasi API di    http://localhost:8000/docs
echo   Tutup kedua jendela hitam untuk menghentikan aplikasi.
echo ============================================================
timeout /t 6 >nul
start http://localhost:5173
exit /b 0

:gagal
echo.
echo   Gagal. Pastikan Python 3.10+ dan Node.js 18+ sudah terpasang
echo   dan bisa dipanggil dari Command Prompt.
pause
exit /b 1
