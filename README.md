# Rabi

Proyek eksperimental [Laravel for Go](https://laravel.com/go) (`go.laravel.com`) sekaligus aplikasi pernikahan pribadi: pasangan, tamu, undangan, rundown, dan halaman situs yang dipakai sendiri.

Ini bukan starter generik dan bukan produk untuk dipakai orang lain. Stack-nya Go, Inertia, Svelte 5, TypeScript, dan Tailwind. Data lokal memakai MySQL dan Redis.

Dokumentasi framework: https://laravel.com/go/docs

## Menjalankan di mesin sendiri

Salin `.env.example` ke `.env`, isi `DATABASE_URL`, `RABI_FALEH_PASSWORD`, dan `RABI_MERDIKA_PASSWORD`, lalu:

```sh
go run . key:generate
go run . migrate
go run . db:seed
npm install
npm run dev
```

Aplikasi terbuka di `http://127.0.0.1:8000`.

## Deploy ke Ubuntu Server

Contoh ini memakai Ubuntu 24.04, satu server, MySQL dan Redis di mesin yang sama, lalu Nginx di depan biner aplikasi. Aplikasi sudah mempercayai proxy `127.0.0.1`, jadi HTTPS cukup diakhiri di Nginx.

Butuh Go 1.27 (sesuai `go.mod`), Node.js 22 atau lebih baru, MySQL, Redis, dan Nginx.

### 1. Paket dasar

```sh
sudo apt update
sudo apt install -y nginx mysql-server redis-server
```

Pasang Go 1.27 dari https://go.dev/dl/ dan Node.js 22 dari https://nodejs.org/, lalu pastikan `go version` dan `node -v` sesuai.

### 2. Database

```sh
sudo mysql
```

```sql
CREATE DATABASE rabi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'rabi'@'127.0.0.1' IDENTIFIED BY 'ganti-sandi-ini';
GRANT ALL PRIVILEGES ON rabi.* TO 'rabi'@'127.0.0.1';
FLUSH PRIVILEGES;
```

### 3. Bangun aplikasi

```sh
sudo mkdir -p /var/www/rabi
sudo chown "$USER":www-data /var/www/rabi
cd /var/www/rabi
git clone <url-repo> .
npm ci
npm run build
go build -o rabi .
sudo mkdir -p storage/framework storage/logs
sudo chown -R www-data:www-data storage
```

Yang harus ada di samping biner: `.env`, `public/` (hasil `npm run build` ada di `public/build/`), dan `storage/`.

### 4. Lingkungan produksi

Salin `.env.example` ke `/var/www/rabi/.env`, lalu setidaknya:

```ini
APP_NAME=Rabi
APP_ENV=production
APP_DEBUG=false
APP_URL=https://contoh.domain

DATABASE_URL=mysql://rabi:ganti-sandi-ini@127.0.0.1/rabi

SESSION_DRIVER=redis
CACHE_STORE=redis
QUEUE_CONNECTION=redis
REDIS_URL=redis://127.0.0.1:6379

RABI_FALEH_PASSWORD=...
RABI_MERDIKA_PASSWORD=...
```

`APP_DEBUG` harus `false`. Buat kunci terpisah dari mesin lokal:

```sh
./rabi key:generate --show
```

Tempel hasilnya ke `APP_KEY`, lalu:

```sh
./rabi migrate --force
./rabi db:seed --force
```

`db:seed` cukup sekali. Perintah itu membuat akun pasangan dan rundown awal bila belum ada.

### 5. systemd

`/etc/systemd/system/rabi.service`:

```ini
[Unit]
Description=Rabi
After=network.target mysql.service redis-server.service

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/rabi
ExecStart=/var/www/rabi/rabi
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

`/etc/systemd/system/rabi-queue.service` sama, dengan `ExecStart=/var/www/rabi/rabi queue:work`.

Biner tanpa argumen mendengarkan `127.0.0.1:8000`. Aktifkan keduanya:

```sh
sudo systemctl daemon-reload
sudo systemctl enable --now rabi rabi-queue
```

Jadwal bawaan (`inspire` tiap jam) dijalankan cron:

```cron
* * * * * cd /var/www/rabi && ./rabi schedule:run >> /dev/null 2>&1
```

### 6. Nginx

`/etc/nginx/sites-available/rabi`:

```nginx
server {
    listen 80;
    server_name contoh.domain;

    root /var/www/rabi/public;

    location /build/ {
        try_files $uri =404;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

`/etc/nginx/conf.d/gzip.conf`, karena bawaan Ubuntu hanya mengompresi HTML. Jangan tulis `gzip on;` di sini; itu sudah ada di `nginx.conf`.

```nginx
gzip_types text/css text/javascript application/javascript application/json image/svg+xml;
gzip_comp_level 5;
gzip_min_length 1024;
gzip_vary on;
```

```sh
sudo ln -s /etc/nginx/sites-available/rabi /etc/nginx/sites-enabled/rabi
sudo nginx -t && sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d contoh.domain
```

Cek hidup aplikasi di `https://contoh.domain/up` (harus `200`).

### Rilis berikutnya

Deploy otomatis: push ke `main` menjalankan GitHub Actions → SSH → `./deploy.sh`. Panduan secrets, SSH, sudo, uji, dan rollback: [docs/cicd-deployment.md](docs/cicd-deployment.md).

Manual di `/var/www/rabi`:

```sh
./deploy.sh
```

Jika memakai worker antrian terpisah, setelah deploy: `./app queue:restart` (systemd akan menyalakan ulang worker dengan binary baru).
