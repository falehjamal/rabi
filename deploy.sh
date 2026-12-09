#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

git pull --ff-only
npm ci --include=dev
npm run build

sudo systemctl stop rabi
# Jika kompilasi gagal, jalankan kembali biner yang masih tersedia.
trap 'if [[ -x ./app ]]; then sudo systemctl start rabi; fi' EXIT
go build -trimpath -ldflags="-s -w" -o app .
trap - EXIT
sudo systemctl start rabi
