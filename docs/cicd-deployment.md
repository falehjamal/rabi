# CI/CD Deployment Rabi

Deploy otomatis ke VPS lewat GitHub Actions + SSH yang menjalankan `./deploy.sh` di `/var/www/rabi` setiap push ke `main`.

## Alur kerja

1. Push (atau merge PR) ke `main` memicu workflow `.github/workflows/deploy.yml`.
2. Runner Ubuntu menyambung ke VPS dengan SSH key dari GitHub Secrets.
3. Di server: `cd /var/www/rabi && ./deploy.sh`.
4. Script menarik kode, build frontend, build binary baru ke `app.new`, migrate, stop service, ganti binary, start service, lalu verifikasi.

Concurrency group `production-deploy` mencegah dua deploy berjalan bersamaan (`cancel-in-progress: false` agar deploy yang sedang jalan tidak dibatalkan).

## GitHub Secrets

Di repository → **Settings → Secrets and variables → Actions**, buat:

| Secret | Isi | Wajib |
| --- | --- | --- |
| `SSH_HOST` | IP atau hostname VPS | Ya |
| `SSH_USER` | User SSH untuk deploy (mis. `deploy`) | Ya |
| `SSH_PRIVATE_KEY` | Private key OpenSSH lengkap (termasuk baris `BEGIN`/`END`) | Ya |
| `SSH_PORT` | Port SSH (default workflow: `22` jika kosong) | Tidak |

Jangan menaruh secret di log, issue, atau file yang di-commit. GitHub Actions sudah menyembunyikan nilai secret di log jika dipakai lewat `${{ secrets.* }}`.

## Setup SSH key di VPS

Di mesin lokal (sekali saja):

```sh
ssh-keygen -t ed25519 -f rabi-deploy -C "github-actions-rabi" -N ""
```

- Private key (`rabi-deploy`) → isi secret `SSH_PRIVATE_KEY`.
- Public key (`rabi-deploy.pub`) → di VPS:

```sh
sudo adduser --disabled-password --gecos "" deploy
sudo mkdir -p /home/deploy/.ssh
sudo chmod 700 /home/deploy/.ssh
echo "ISI_PUBLIC_KEY_DI_SINI" | sudo tee -a /home/deploy/.ssh/authorized_keys
sudo chmod 600 /home/deploy/.ssh/authorized_keys
sudo chown -R deploy:deploy /home/deploy/.ssh
```

Batasi akses SSH (contoh di `/etc/ssh/sshd_config.d/rabi-deploy.conf`):

```text
Match User deploy
  PasswordAuthentication no
  PubkeyAuthentication yes
  AllowTcpForwarding no
  X11Forwarding no
```

Lalu `sudo systemctl reload ssh`.

Pastikan user `deploy` bisa masuk ke repo:

```sh
sudo usermod -aG www-data deploy
sudo chown -R deploy:www-data /var/www/rabi
sudo chmod -R u+rwX,g+rwX /var/www/rabi
# biarkan .env hanya dibaca owner/group deploy
sudo chmod 640 /var/www/rabi/.env
```

Remote git di server harus bisa `git pull` tanpa prompt (deploy key read-only ke GitHub, atau credential yang sudah diset untuk user `deploy`).

## Permission sudo untuk systemctl

User deploy hanya boleh stop/start/status service `rabi`:

```sh
sudo tee /etc/sudoers.d/rabi-deploy >/dev/null <<'EOF'
deploy ALL=(root) NOPASSWD: /bin/systemctl stop rabi, /bin/systemctl start rabi, /bin/systemctl is-active rabi, /bin/systemctl status rabi
EOF
sudo chmod 440 /etc/sudoers.d/rabi-deploy
sudo visudo -cf /etc/sudoers.d/rabi-deploy
```

Sesuaikan path `systemctl` jika berbeda (`which systemctl`).

## Systemd

Service production: `rabi.service`, binary: `/var/www/rabi/app`, working directory `/var/www/rabi`.

Contoh unit (sesuaikan jika sudah ada):

```ini
[Unit]
Description=Rabi
After=network.target mysql.service redis-server.service

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/rabi
ExecStart=/var/www/rabi/app
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Setelah mengubah unit: `sudo systemctl daemon-reload && sudo systemctl enable --now rabi`.

## Migration di production

Laravel Go menanam migration di binary. Script build dulu ke `app.new`, lalu:

```sh
./app.new migrate --force
```

`--force` **hanya** melewati prompt “Are you sure…” saat `APP_ENV=production`. Di CI/SSH tanpa TTY, tanpa flag ini migrate selalu dibatalkan (fallback konfirmasi = no). Ini **bukan** `migrate:fresh` dan tidak menghapus database.

Jangan memakai `migrate:fresh`, `git reset --hard`, atau `git clean -fd` di production.

## Pengujian CI/CD

1. Pastikan secrets terisi dan SSH manual berhasil:

   ```sh
   ssh -i rabi-deploy -p 22 deploy@SSH_HOST 'cd /var/www/rabi && ./deploy.sh'
   ```

2. Push commit kecil ke `main` (atau merge PR).
3. Di GitHub → **Actions**, buka workflow **Deploy**; harus hijau.
4. Di VPS: `sudo systemctl status rabi` dan cek `https://domain/up`.

Jika gagal, Actions berstatus failed; baca log step SSH (secret tetap tersembunyi).

## Rollback

Migration Laravel Go **hanya maju**; tidak ada rollback schema otomatis. Rencana rollback:

### Binary saja (kode/Go gagal, schema sudah OK)

```sh
cd /var/www/rabi
sudo systemctl stop rabi
cp -f ./app.bak ./app
chmod 755 ./app
sudo systemctl start rabi
sudo systemctl is-active rabi
```

`deploy.sh` menyimpan `app.bak` sebelum menukar binary.

### Kembali ke commit sebelumnya

```sh
cd /var/www/rabi
git fetch origin
git checkout main
git pull --ff-only
git rev-parse HEAD   # catat hash buruk
# checkout commit baik, lalu build ulang — atau pakai app.bak jika cukup
sudo systemctl stop rabi
# restore binary cadangan ATAU:
# git checkout <commit-baik> && npm ci --include=dev && npm run build && go build ... -o app .
sudo systemctl start rabi
```

Jika migration baru sudah jalan dan harus dibatalkan secara data, tulis **migration baru** yang memperbaiki schema (forward-only). Jangan edit migration yang sudah pernah dijalankan di production.

## Yang tidak dilakukan script

- Tidak mengubah `.env` production
- Tidak `git reset --hard` / `git clean -fd`
- Tidak `migrate:fresh` / hapus database
- Tidak menampilkan private key di log Actions
