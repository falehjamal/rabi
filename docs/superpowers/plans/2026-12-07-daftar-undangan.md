# Rencana implementasi daftar undangan

Gunakan `superpowers:executing-plans` untuk menjalankan langkah di bawah.

Tujuannya adalah mengganti Welcome dengan login dan satu daftar undangan yang dipakai bersama Faleh dan Merdika. Laravel for Go menangani sesi, penyimpanan, validasi, dan log penghapusan. Halaman Inertia menggunakan adapter React yang terpasang dan mengikuti desain flat mobile-first.

Rancangan yang disetujui ada di `docs/superpowers/specs/2026-12-07-daftar-undangan-design.md`.

## Login dan akun

- [x] Tambahkan kolom username unik lewat migrasi maju dan tambahkan field ke `models.User`. Pertahankan akun lama dengan username kosong.
- [x] Ganti akun contoh di seeder dengan `faleh` dan `merdika`. Ambil kata sandi dari konfigurasi lingkungan, gunakan hashing framework, dan pertahankan kata sandi akun yang sudah dibuat saat seeder dijalankan kembali.
- [x] Buat handler sesi `Create`, `Store`, dan `Destroy` di `handlers/login`, halaman `Auth/Login`, rute login dan logout, serta perlindungan sesi untuk halaman undangan. Ganti tes Welcome dengan tes alur masuk halaman utama.

## Daftar dan riwayat undangan

- [x] Buat migrasi dan model `Invitation` serta `InvitationDeletion`. Buat handler `Index`, `Create`, `Store`, `Show`, `Edit`, `Update`, dan `Destroy` di `handlers/invitations`. Validasi kategori `faleh` atau `merdika` dan izinkan nomor HP serta alamat kosong. Daftar hanya mengirim kolom yang dipakai.
- [x] Di `Destroy`, hapus undangan dan simpan nama, kategori, username pelaku, dan waktu dalam transaksi. Rute riwayat memakai handler `Index` di `handlers/invitationdeletions`.
- [x] Buat halaman `Invitations/Index`, `Create`, `Show`, `Edit`, dan `Deletions` beserta komponen form dan badge yang dipakai bersama. Nama membuka detail. Filter memakai URL. Detail meminta konfirmasi saat menghapus. Hapus halaman dan handler Welcome serta aset yang hanya dipakai Welcome.

## Verifikasi

- [x] Jalankan `go test ./...`, `go vet ./...`, `npm run types:check`, `npm run check`, dan `npm run build`.
- [x] Periksa login kedua akun, izin lintas kategori, filter, data opsional, alamat di detail, serta pencatatan riwayat sekali per penghapusan. Periksa pengulangan seeder dan permintaan penghapusan berulang.
