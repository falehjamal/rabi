#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

echo "==> Menarik kode terbaru (ff-only)"
git pull --ff-only

echo "==> Install dependency frontend"
npm ci --include=dev

echo "==> Build frontend"
npm run build

echo "==> Build binary baru (app.new) tanpa menyentuh binary yang sedang jalan"
go build -trimpath -ldflags="-s -w" -o app.new .

# Migration tertanam di binary Laravel Go. Jalankan dari binary baru
# sebelum service dihentikan agar downtime tetap pendek.
#
# --force hanya melewati prompt konfirmasi saat APP_ENV=production.
# Wajib di CI/SSH non-interaktif: tanpa TTY, Confirm fallback-nya "no"
# sehingga migrate selalu dibatalkan. Bukan migrate:fresh dan tidak
# menghapus database.
echo "==> Menjalankan migration"
./app.new migrate --force

echo "==> Menghentikan service rabi"
sudo systemctl stop rabi

# Jika swap/start gagal, coba nyalakan lagi service dengan binary yang ada.
trap 'if [[ -x ./app ]]; then sudo systemctl start rabi || true; fi' EXIT

echo "==> Mengganti binary (simpan cadangan app.bak)"
if [[ -x ./app ]]; then
	cp -f ./app ./app.bak
fi
mv -f ./app.new ./app
chmod 755 ./app

echo "==> Menjalankan service rabi"
sudo systemctl start rabi
trap - EXIT

echo "==> Memverifikasi service"
sudo systemctl is-active --quiet rabi
sudo systemctl --no-pager --full status rabi | head -n 20

echo "==> Deploy selesai"
