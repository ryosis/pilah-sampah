FROM python:3.11-slim

# PIP_PROGRESS_BAR=off mematikan animasi batang kemajuan milik pip.
# Animasi itu membuat thread baru, dan di dalam Docker dengan memori terbatas
# pembuatan thread bisa gagal sehingga muncul:
#     RuntimeError: can't start new thread
# Mematikannya membuat pemasangan lebih hemat sekaligus lebih tahan banting.
#
# OMP/OPENBLAS/MKL_NUM_THREADS=1 memaksa pustaka numerik memakai satu thread.
# Pada Docker Desktop versi lama, pembuatan thread di dalam kontainer ditolak
# sistem ("pthread_create failed ... Operation not permitted") dan itu bisa
# membuat proses mati mendadak dengan kode 139. Satu thread sudah cukup:
# aplikasi ini memproses satu gambar pada satu waktu.
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    PIP_ROOT_USER_ACTION=ignore \
    PIP_PROGRESS_BAR=off \
    PIP_DEFAULT_TIMEOUT=180 \
    PIP_RETRIES=5 \
    OMP_NUM_THREADS=1 \
    OPENBLAS_NUM_THREADS=1 \
    MKL_NUM_THREADS=1 \
    MODEL_DIR=/app/models

WORKDIR /app

# PyTorch versi CPU jauh lebih ringan (~200 MB) daripada versi CUDA (~2,5 GB).
# Dipasang lebih dulu agar lapisan ini tetap di-cache saat kode berubah.
# Butuh versi lain? bangun dengan:
#   docker-compose build --build-arg TORCH_INDEX=https://pypi.org/simple
ARG TORCH_INDEX=https://download.pytorch.org/whl/cpu
RUN pip install --progress-bar off --index-url ${TORCH_INDEX} torch torchvision

COPY requirements.txt .
RUN pip install --progress-bar off -r requirements.txt

COPY app ./app

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=90s --retries=3 \
    CMD python -c "import urllib.request;urllib.request.urlopen('http://127.0.0.1:8000/api/health')"

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
